// ============================================================
// Grmlin's own plumbing: locks and the email outbox
// ============================================================
// Tables the framework uses to stay correct when several servers (functions,
// Workers, Node processes) run at once. Modules use them through
// grmcore/server/locks and grmcore/server/email, never directly.
// ============================================================
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core"

/**
 * One row while someone holds a lock (withLock in grmcore/server/locks).
 * A row past expiresAt is free to take: a crashed holder never blocks forever.
 */
export const grmLock = pgTable("grm_lock", {
  key: text("key").primaryKey(),
  /** A random id per holder, so only the holder can release it. */
  owner: text("owner").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
})

/**
 * Every email the app sent, or tried to (sendEmail in grmcore/server/email).
 * A send with a `key` happens once: a cron job that runs twice, or a retried
 * request, finds the key here and skips it. Old rows go in the cleanup job.
 */
export const emailOutbox = pgTable(
  "email_outbox",
  {
    id: text("id").primaryKey(),
    /** Set by the caller for sends that must happen once, e.g. "welcome:<userId>". */
    key: text("key").unique(),
    to: text("to").notNull(),
    subject: text("subject").notNull(),
    /** sending → sent | failed | printed (no RESEND_API_KEY: shown in the terminal). */
    status: text("status").notNull(),
    /** The provider's message id, to look it up in Resend. */
    providerId: text("provider_id"),
    error: text("error"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("email_outbox_created_at_idx").on(t.createdAt)]
)
