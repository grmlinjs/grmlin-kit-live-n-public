// ============================================================
// Tickets: the support module's server logic (API files stay thin)
// ============================================================
// Space side goes through ctx.db (spaceDb), so a space only ever sees its own
// tickets and messages. Studio side reads across spaces. A new message and
// its ticket's status are written together (atomic), so a ticket never ends
// up without its first message or with a reply that didn't reopen it.
//
// Every new message emails the other side: staff get SUPPORT_EMAIL (or
// ADMIN_EMAILS); the customer gets the address of whoever opened the ticket,
// while they're still in the space. A failed email is logged, never fatal.
// ============================================================
import { and, asc, count, desc, eq, inArray, type SQL } from "drizzle-orm"

import { spacePath } from "~grmcore/modules/areas"
import { atomic, db, schema } from "~neon/db.server"
import { sendEmail, type Email } from "~grmcore/server/email/email.server"
import { actionEmail } from "~grmcore/server/email/templates.server"
import { env } from "~grmcore/server/env.server"
import type { SpaceDb } from "~grmcore/server/spaces/space.server"

import { supportMessage, supportTicket } from "../schema"
import type { Message, Ticket, TicketStatus } from "../support-ticket-model"

type Row = typeof supportTicket.$inferSelect
type Person = { id: string; name: string; email: string }
type SpaceRef = { id: string; name: string; slug: string }

const toTicket = (r: Row, space?: SpaceRef): Ticket => ({
  id: r.id,
  number: r.number,
  subject: r.subject,
  status: r.status as TicketStatus,
  createdBy: r.createdBy,
  createdByName: r.createdByName,
  createdByEmail: r.createdByEmail,
  createdAt: r.createdAt.toISOString(),
  lastMessageAt: r.lastMessageAt.toISOString(),
  lastFromStaff: r.lastFromStaff,
  ...(space ? { space } : {}),
})

const toMessage = (m: typeof supportMessage.$inferSelect): Message => ({
  id: m.id,
  authorName: m.authorName,
  fromStaff: m.fromStaff,
  body: m.body,
  createdAt: m.createdAt.toISOString(),
})

/** A ticket's messages, oldest first. Always filtered by its space too. */
function messagesOf(ticket: { id: string; spaceId: string }) {
  return db()
    .select()
    .from(supportMessage)
    .where(
      and(
        eq(supportMessage.spaceId, ticket.spaceId),
        eq(supportMessage.ticketId, ticket.id)
      )
    )
    .orderBy(asc(supportMessage.createdAt))
    .then((rows) => rows.map(toMessage))
}

const newMessage = (
  ticket: { id: string; spaceId: string },
  by: { id: string; name: string },
  body: string,
  fromStaff = false
) => ({
  id: crypto.randomUUID(),
  spaceId: ticket.spaceId,
  ticketId: ticket.id,
  authorId: by.id,
  authorName: by.name,
  fromStaff,
  body,
})

// ---- Emails -------------------------------------------------------------

const appUrl = () => env().APP_URL.replace(/\/$/, "")

function staffInbox(): string[] {
  const e = env()
  return (e.SUPPORT_EMAIL || e.ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
}

const excerpt = (body: string) =>
  body.length > 400 ? `${body.slice(0, 400)}…` : body

/** Send in parallel; a failure is logged and never fails the request. */
async function sendAll(emails: Email[]) {
  const results = await Promise.allSettled(emails.map((e) => sendEmail(e)))
  for (const r of results)
    if (r.status === "rejected")
      console.error("[support] email failed", r.reason)
}

function tellStaff(t: Row, from: string, body: string, isNew: boolean) {
  const url = `${appUrl()}/studio/support/${t.id}`
  return sendAll(
    staffInbox().map((to) =>
      actionEmail({
        to,
        url,
        subject: `${isNew ? "New ticket" : "Reply"} #${t.number}: ${t.subject}`,
        heading: `${from} ${isNew ? "opened a ticket" : "replied"}`,
        body: excerpt(body),
        cta: "Open in Studio",
        footnote: "You get this because you handle support.",
      })
    )
  )
}

/** Is the person who opened it still in the space? (Replies can be private.) */
async function stillInSpace(t: Row) {
  if (!t.createdBy) return false
  const [m] = await db()
    .select({ id: schema.member.id })
    .from(schema.member)
    .where(
      and(
        eq(schema.member.organizationId, t.spaceId),
        eq(schema.member.userId, t.createdBy)
      )
    )
    .limit(1)
  return Boolean(m)
}

async function tellCustomer(t: Row, spaceSlug: string, body: string) {
  if (!t.createdByEmail || !(await stillInSpace(t))) return
  await sendAll([
    actionEmail({
      to: t.createdByEmail,
      url: `${appUrl()}${spacePath(spaceSlug, "support", t.id)}`,
      subject: `Re: ${t.subject} [#${t.number}]`,
      heading: "Support replied",
      body: excerpt(body),
      cta: "See the conversation",
      footnote: `About ticket #${t.number}. Reply from the link above.`,
    }),
  ])
}

// ---- Space side ---------------------------------------------------------

export async function listSpaceTickets(sdb: SpaceDb) {
  const rows = await sdb.select(supportTicket, undefined, {
    orderBy: [desc(supportTicket.lastMessageAt)],
  })
  return rows.map((r) => toTicket(r))
}

export async function getSpaceTicket(sdb: SpaceDb, id: string) {
  const row = await sdb.first(supportTicket, eq(supportTicket.id, id))
  return row ? { ticket: toTicket(row), messages: await messagesOf(row) } : null
}

export async function openTicket(
  sdb: SpaceDb,
  by: Person,
  input: { subject: string; body: string }
) {
  const ticket = { id: crypto.randomUUID(), spaceId: sdb.spaceId }
  await atomic((d) => [
    d.insert(supportTicket).values({
      ...ticket,
      subject: input.subject,
      createdBy: by.id,
      createdByName: by.name,
      createdByEmail: by.email,
    }),
    d.insert(supportMessage).values(newMessage(ticket, by, input.body)),
  ])
  const row = (await sdb.first(supportTicket, eq(supportTicket.id, ticket.id)))!
  await tellStaff(row, by.name, input.body, true)
  return toTicket(row)
}

/** A reply from the space: the ticket needs support again (reopens if closed). */
export async function customerReply(
  sdb: SpaceDb,
  id: string,
  by: Person,
  body: string
) {
  const row = await sdb.first(supportTicket, eq(supportTicket.id, id))
  if (!row) return null
  await atomic((d) => [
    d.insert(supportMessage).values(newMessage(row, by, body)),
    d
      .update(supportTicket)
      .set({ status: "open", lastMessageAt: new Date(), lastFromStaff: false })
      .where(sdb.where(supportTicket, eq(supportTicket.id, id))),
  ])
  await tellStaff(row, by.name, body, false)
  return getSpaceTicket(sdb, id)
}

/** The space closes its own ticket (or reopens it). */
export async function setSpaceTicketStatus(
  sdb: SpaceDb,
  id: string,
  status: "open" | "closed"
) {
  const [row] = await sdb.update(
    supportTicket,
    { status },
    eq(supportTicket.id, id)
  )
  return row ? toTicket(row) : null
}

// ---- Studio side --------------------------------------------------------

const spaceCols = {
  id: schema.organization.id,
  name: schema.organization.name,
  slug: schema.organization.slug,
}

/** Tickets with their space, newest activity first. */
function withSpace(where?: SQL) {
  return db()
    .select({ t: supportTicket, space: spaceCols })
    .from(supportTicket)
    .innerJoin(
      schema.organization,
      eq(schema.organization.id, supportTicket.spaceId)
    )
    .where(where)
    .orderBy(desc(supportTicket.lastMessageAt))
}

export async function listAllTickets(statuses?: TicketStatus[]) {
  const rows = await withSpace(
    statuses?.length ? inArray(supportTicket.status, statuses) : undefined
  ).limit(200)
  return rows.map((r) => toTicket(r.t, r.space))
}

async function findAny(id: string) {
  const [r] = await withSpace(eq(supportTicket.id, id)).limit(1)
  return r
}

export async function getAnyTicket(id: string) {
  const r = await findAny(id)
  return r
    ? { ticket: toTicket(r.t, r.space), messages: await messagesOf(r.t) }
    : null
}

/** A reply from you (Studio). Default status after it: waiting on the customer. */
export async function staffReply(
  id: string,
  by: { id: string; name: string },
  body: string,
  status: TicketStatus = "waiting"
) {
  const r = await findAny(id)
  if (!r) return null
  await atomic((d) => [
    d.insert(supportMessage).values(newMessage(r.t, by, body, true)),
    d
      .update(supportTicket)
      .set({ status, lastMessageAt: new Date(), lastFromStaff: true })
      .where(eq(supportTicket.id, id)),
  ])
  await tellCustomer(r.t, r.space.slug, body)
  return getAnyTicket(id)
}

export async function setAnyTicketStatus(id: string, status: TicketStatus) {
  const [row] = await db()
    .update(supportTicket)
    .set({ status })
    .where(eq(supportTicket.id, id))
    .returning()
  return row ? toTicket(row) : null
}

/** Tickets that need you: open ones. */
export async function openCount() {
  const [row] = await db()
    .select({ n: count() })
    .from(supportTicket)
    .where(eq(supportTicket.status, "open"))
  return row?.n ?? 0
}
