// What support holds about one person, for "Download my data" and "Delete my
// account" (grmcore/server/privacy). Tickets belong to the space and stay;
// the person's name and email on them are replaced.
import { eq } from "drizzle-orm"

import { db } from "~neon/db.server"

import { supportMessage, supportTicket } from "../schema"

/** Shown on tickets and messages whose author deleted their account. */
export const DELETED_NAME = "Deleted account"

export async function exportUser(userId: string) {
  const tickets = await db()
    .select({
      number: supportTicket.number,
      subject: supportTicket.subject,
      status: supportTicket.status,
      createdAt: supportTicket.createdAt,
    })
    .from(supportTicket)
    .where(eq(supportTicket.createdBy, userId))
  const messages = await db()
    .select({
      ticket: supportTicket.number,
      body: supportMessage.body,
      createdAt: supportMessage.createdAt,
    })
    .from(supportMessage)
    .innerJoin(supportTicket, eq(supportMessage.ticketId, supportTicket.id))
    .where(eq(supportMessage.authorId, userId))
  return { ticketsOpened: tickets, messagesWritten: messages }
}

export async function eraseUser(userId: string) {
  await db()
    .update(supportTicket)
    .set({ createdBy: null, createdByName: DELETED_NAME, createdByEmail: null })
    .where(eq(supportTicket.createdBy, userId))
  await db()
    .update(supportMessage)
    .set({ authorId: null, authorName: DELETED_NAME })
    .where(eq(supportMessage.authorId, userId))
}
