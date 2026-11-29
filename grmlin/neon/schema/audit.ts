// ============================================================
// Audit log: who did what, especially while "logged in as" someone
// ============================================================
// Written by grmcore/server/audit/audit.server.ts: platform admin actions (Studio),
// changes to a space's people, and every change made during an impersonated
// session. Read in Studio → Audit log. Rows outlive the people in them (ids
// are kept as plain text, with an email snapshot).
// ============================================================
import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core"

export const auditLog = pgTable(
  "audit_log",
  {
    id: text("id").primaryKey(),
    at: timestamp("at").defaultNow().notNull(),
    /** Who did it (the admin, when acting as someone: see impersonatorId). */
    actorId: text("actor_id"),
    actorEmail: text("actor_email"),
    /** Set when a platform admin did it while logged in as actorId. */
    impersonatorId: text("impersonator_id"),
    /** The space it happened in, if any. */
    spaceId: text("space_id"),
    /** e.g. "admin.impersonate", "member.role", "as-user.request". */
    action: text("action").notNull(),
    /** What it was done to: a user id, an email, a path… */
    target: text("target"),
    details: jsonb("details").$type<Record<string, unknown>>(),
    ip: text("ip"),
  },
  (t) => [
    index("audit_log_at_idx").on(t.at),
    index("audit_log_space_id_idx").on(t.spaceId),
    index("audit_log_actor_id_idx").on(t.actorId),
  ]
)
