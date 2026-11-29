// ============================================================
// Transactional email, through the outbox
// ============================================================
// Sends through Resend's HTTP API when RESEND_API_KEY is set; otherwise prints
// the message (and its links) to the server console so local auth flows work
// with zero setup. Swap the transport here — callers only use sendEmail().
//
// Every send is written to the email_outbox table first (neon/schema/system.ts).
// Give a send a `key` when it must happen once, whatever runs it twice (a cron
// job that overlaps, a retried request):
//
//   await sendEmail(welcomeTemplate(user), { key: `welcome:${user.id}` })
//
// A key that was sent already is skipped; one that failed is tried again.
// ============================================================

import { eq, sql } from "drizzle-orm"

import { env } from "~grmcore/server/env.server"
import { db, schema } from "~neon/db.server"

export type Email = {
  to: string
  subject: string
  html: string
  text: string
}

export type SendOptions = {
  /** Unique per message, e.g. `trial-ends:${spaceId}:${date}`. Sent at most once. */
  key?: string
}

/** "sent" (or "printed" without a Resend key), or "skipped": this key went already. */
export type SendResult = "sent" | "printed" | "skipped"

/** Claim the outbox row; false when another send owns this key. */
async function claim(id: string, email: Email, key: string | null) {
  const o = schema.emailOutbox
  const values = {
    id,
    key,
    to: email.to,
    subject: email.subject,
    status: "sending",
  }
  if (!key) {
    await db().insert(o).values(values)
    return true
  }
  const rows = await db()
    .insert(o)
    .values(values)
    .onConflictDoUpdate({
      target: o.key,
      set: { id, status: "sending", error: null, createdAt: sql`now()` },
      // Only a failed send is tried again; a sent (or sending) one is left alone.
      setWhere: eq(o.status, "failed"),
    })
    .returning({ id: o.id })
  return rows[0]?.id === id
}

async function mark(
  id: string,
  values: Partial<typeof schema.emailOutbox.$inferInsert>
) {
  const o = schema.emailOutbox
  await db().update(o).set(values).where(eq(o.id, id))
}

export async function sendEmail(
  email: Email,
  { key }: SendOptions = {}
): Promise<SendResult> {
  const { RESEND_API_KEY, EMAIL_FROM, NODE_ENV } = env()

  if (!RESEND_API_KEY && NODE_ENV === "production") {
    throw new Error(
      "RESEND_API_KEY is not set — refusing to drop emails in production."
    )
  }

  const id = crypto.randomUUID()
  if (!(await claim(id, email, key ?? null))) return "skipped"

  if (!RESEND_API_KEY) {
    console.info(
      `\n📧  [email:dev] to=${email.to}\n    subject: ${email.subject}\n    ${email.text.replace(/\n/g, "\n    ")}\n`
    )
    await mark(id, { status: "printed" })
    return "printed"
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
        // Resend drops a repeat of the same key for 24 hours: a second guard.
        ...(key ? { "Idempotency-Key": key.slice(0, 256) } : {}),
      },
      body: JSON.stringify({ from: EMAIL_FROM, ...email }),
    })
    if (!res.ok)
      throw new Error(`Resend responded ${res.status}: ${await res.text()}`)
    const sent = (await res.json().catch(() => ({}))) as { id?: string }
    await mark(id, { status: "sent", providerId: sent.id ?? null })
    return "sent"
  } catch (error) {
    await mark(id, {
      status: "failed",
      error: String((error as Error).message ?? error).slice(0, 1000),
    }).catch(() => {})
    throw error
  }
}
