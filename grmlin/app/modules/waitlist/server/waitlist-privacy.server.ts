// A person who has an account may also be on the waitlist (same email):
// their entry is part of "Download my data", and goes with "Delete my account".
import { eq } from "drizzle-orm"

import { db, schema } from "~neon/db.server"

import { waitlistEntry as w } from "../schema"

async function emailOf(userId: string) {
  const [u] = await db()
    .select({ email: schema.user.email })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1)
  return u?.email.toLowerCase() ?? null
}

export async function exportUser(userId: string) {
  const email = await emailOf(userId)
  if (!email) return null
  const [row] = await db()
    .select({
      email: w.email,
      source: w.source,
      joinedAt: w.createdAt,
      confirmedAt: w.confirmedAt,
      invitedAt: w.invitedAt,
    })
    .from(w)
    .where(eq(w.email, email))
    .limit(1)
  return row ?? null
}

export async function eraseUser(userId: string) {
  const email = await emailOf(userId)
  if (email) await db().delete(w).where(eq(w.email, email))
}
