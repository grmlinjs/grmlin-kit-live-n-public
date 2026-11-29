// ============================================================
// audit(): write one line to the audit log (Studio → Audit log)
// ============================================================
//   await audit({ action: "site.delete", actor: session, spaceId, target: id })
//
// Core records platform admin actions, changes to a space's people (Better
// Auth hooks in grmcore/server/auth/auth.server.ts) and every change made while a
// platform admin is "logged in as" someone (session.server.ts). Modules can
// call it for their own sensitive actions. It never throws: a failed write
// is logged and the request carries on.
// ============================================================
import { randomUUID } from "node:crypto"

import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm"

import { db, schema } from "~neon/db.server"
import { clientIp } from "~grmcore/server/http/client-ip.server"

const { auditLog } = schema

/** Enough of a Better Auth session to say who did it. */
type Actor = {
  user: { id: string; email: string }
  session: { impersonatedBy?: string | null }
}

export type AuditEntry = {
  action: string
  actor?: Actor | null
  spaceId?: string | null
  target?: string | null
  details?: Record<string, unknown>
  request?: Request
}

export async function audit(entry: AuditEntry) {
  try {
    await db()
      .insert(auditLog)
      .values({
        id: randomUUID(),
        action: entry.action,
        actorId: entry.actor?.user.id ?? null,
        actorEmail: entry.actor?.user.email ?? null,
        impersonatorId: entry.actor?.session.impersonatedBy ?? null,
        spaceId: entry.spaceId ?? null,
        target: entry.target ?? null,
        details: entry.details ?? null,
        ip: clientIp(entry.request),
      })
  } catch (error) {
    console.error("[audit] could not write", entry.action, error)
  }
}

export type AuditRow = typeof auditLog.$inferSelect

/** Newest first; `before` (the id of the last row you have) pages back, `q` searches action/email/target. */
export async function listAudit({
  before,
  q,
  spaceId,
  limit = 50,
}: {
  before?: string
  q?: string
  spaceId?: string
  limit?: number
}): Promise<AuditRow[]> {
  const where: SQL[] = []
  // Keyset paging on (at, id), compared with the stored values: rows that
  // share a timestamp are neither skipped nor repeated, and an unknown cursor
  // gives an empty page instead of an error.
  if (before)
    where.push(
      sql`(${auditLog.at}, ${auditLog.id}) < (select a.at, a.id from ${auditLog} a where a.id = ${before})`
    )
  if (spaceId) where.push(eq(auditLog.spaceId, spaceId))
  if (q) {
    const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`
    where.push(
      or(
        ilike(auditLog.action, like),
        ilike(auditLog.actorEmail, like),
        ilike(auditLog.target, like)
      )!
    )
  }
  return db()
    .select()
    .from(auditLog)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(auditLog.at), desc(auditLog.id))
    .limit(Math.min(limit, 200))
}
