// Everything the waitlist does with its table.
import {
  and,
  count,
  desc,
  eq,
  ilike,
  isNotNull,
  isNull,
  lt,
  or,
  sql,
} from "drizzle-orm"

import { db } from "~neon/db.server"

import { waitlistEntry as w } from "../schema"
import type { Counts, Entry } from "../waitlist-entry-model"
import { sendConfirm, sendOpen } from "./waitlist-emails.server"

const randomToken = () =>
  `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "")

/**
 * Someone typed their email on /waitlist. New: a row and a confirmation
 * email. Already there and not confirmed: the email again (once a day).
 * Already confirmed: nothing. The answer is the same in every case, so the
 * form never tells a stranger who is on the list. A failed email keeps the
 * row (rule 46) and answers emailSent: false, so the page can say so.
 */
export async function join(
  email: string,
  source: string | null
): Promise<{ emailSent: boolean }> {
  const [row] = await db()
    .insert(w)
    .values({ id: crypto.randomUUID(), email, token: randomToken(), source })
    .onConflictDoUpdate({
      target: w.email,
      // A no-op update, so the existing row comes back.
      set: { email: sql`excluded.email` },
    })
    .returning({
      id: w.id,
      email: w.email,
      token: w.token,
      confirmedAt: w.confirmedAt,
    })
  if (!row || row.confirmedAt) return { emailSent: true }
  try {
    await sendConfirm(row)
    return { emailSent: true }
  } catch (error) {
    console.error("[waitlist] confirmation email failed", error)
    return { emailSent: false }
  }
}

/** The confirmation link was opened. False for a token we don't know. */
export async function confirm(token: string) {
  const rows = await db()
    .update(w)
    .set({ confirmedAt: sql`coalesce(${w.confirmedAt}, now())` })
    .where(eq(w.token, token))
    .returning({ id: w.id })
  return rows.length > 0
}

/** "Leave the list": the row goes. False for a token we don't know. */
export async function leave(token: string) {
  const rows = await db()
    .delete(w)
    .where(eq(w.token, token))
    .returning({ id: w.id })
  return rows.length > 0
}

const PAGE = 50

const toEntry = (r: typeof w.$inferSelect): Entry => ({
  id: r.id,
  email: r.email,
  source: r.source,
  createdAt: r.createdAt.toISOString(),
  confirmedAt: r.confirmedAt?.toISOString() ?? null,
  invitedAt: r.invitedAt?.toISOString() ?? null,
})

/** Studio: newest first, 50 a page; `before` is the id of the last row shown. */
export async function list({ q, before }: { q?: string; before?: string }) {
  const conditions = []
  if (q) conditions.push(ilike(w.email, `%${q.replace(/[\\%_]/g, "\\$&")}%`))
  if (before) {
    const [last] = await db()
      .select({ createdAt: w.createdAt, id: w.id })
      .from(w)
      .where(eq(w.id, before))
      .limit(1)
    if (!last) return []
    conditions.push(
      or(
        lt(w.createdAt, last.createdAt),
        and(eq(w.createdAt, last.createdAt), lt(w.id, last.id))
      )
    )
  }
  const rows = await db()
    .select()
    .from(w)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(w.createdAt), desc(w.id))
    .limit(PAGE)
  return rows.map(toEntry)
}

export async function counts(): Promise<Counts> {
  const [row] = await db()
    .select({
      total: count(),
      confirmed: count(w.confirmedAt),
      waiting:
        sql<number>`count(*) filter (where ${w.confirmedAt} is not null and ${w.invitedAt} is null)`.mapWith(
          Number
        ),
    })
    .from(w)
  return row ?? { total: 0, confirmed: 0, waiting: 0 }
}

export async function remove(id: string) {
  const rows = await db().delete(w).where(eq(w.id, id)).returning({ id: w.id })
  return rows.length > 0
}

/** Every confirmed entry, oldest first, for the CSV download. */
export async function allConfirmed() {
  const rows = await db()
    .select()
    .from(w)
    .where(isNotNull(w.confirmedAt))
    .orderBy(w.createdAt)
  return rows.map(toEntry)
}

/**
 * "We're open": email the next `batch` confirmed people who haven't had it,
 * oldest first (first come, first served). Each send has its own outbox
 * key, so clicking twice, or two admins at once, never emails anyone twice.
 */
export async function inviteNext(batch: number) {
  const next = await db()
    .select({ id: w.id, email: w.email, token: w.token })
    .from(w)
    .where(and(isNotNull(w.confirmedAt), isNull(w.invitedAt)))
    .orderBy(w.createdAt, w.id)
    .limit(batch)
  let sent = 0
  const failed: string[] = []
  for (const entry of next) {
    try {
      await sendOpen(entry)
      await db()
        .update(w)
        .set({ invitedAt: new Date() })
        .where(eq(w.id, entry.id))
      sent++
    } catch (error) {
      console.error("[waitlist] open email failed", entry.email, error)
      failed.push(entry.email)
    }
  }
  return { sent, failed, ...(await counts()) }
}
