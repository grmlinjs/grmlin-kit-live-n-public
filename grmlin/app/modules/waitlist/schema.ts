// ============================================================
// Waitlist: people waiting for the launch
// ============================================================
// Platform-wide, not a space's data: these people have no account yet, so
// there is no space_id. Written by the public join form (confirmed by an
// emailed link) and read only in Studio.
// ============================================================
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core"

export const waitlistEntry = pgTable(
  "waitlist_entry",
  {
    id: text("id").primaryKey(),
    /** Lowercased and trimmed, so one person is one row. */
    email: text("email").notNull().unique(),
    /** A random secret in their links (confirm, leave). Never shown in Studio. */
    token: text("token").notNull().unique(),
    /** Where they came from: ?ref= on the page, e.g. "twitter". Optional. */
    source: text("source"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    /** Set when they opened the confirmation link. Only confirmed people are emailed again. */
    confirmedAt: timestamp("confirmed_at"),
    /** Set when "we're open" was sent to them. */
    invitedAt: timestamp("invited_at"),
  },
  (t) => [index("waitlist_entry_created_at_idx").on(t.createdAt, t.id)]
)
