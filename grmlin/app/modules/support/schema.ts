// ============================================================
// Support tickets: a space asks you (the SaaS owner) for help
// ============================================================
// A ticket belongs to a space and the person who opened it; replies are
// messages, from the customer side or from staff (Studio → Support).
// ============================================================
import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

import { organization } from "~neon/schema/auth"

export const supportTicket = pgTable(
  "support_ticket",
  {
    id: text("id").primaryKey(),
    /** #1001, #1002…: what people quote in emails. */
    number: integer("number").generatedAlwaysAsIdentity({ startWith: 1001 }),
    spaceId: text("space_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    /** "open" (needs you) · "waiting" (on the customer) · "closed". */
    status: text("status").notNull().default("open"),
    /** Who opened it (kept as text: tickets outlive accounts). */
    createdBy: text("created_by"),
    createdByName: text("created_by_name"),
    createdByEmail: text("created_by_email"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    /** The latest message, for sorting and "needs a reply". */
    lastMessageAt: timestamp("last_message_at").defaultNow().notNull(),
    lastFromStaff: boolean("last_from_staff").default(false).notNull(),
  },
  (t) => [
    index("support_ticket_space_id_idx").on(t.spaceId),
    index("support_ticket_status_idx").on(t.status, t.lastMessageAt),
  ]
)

export const supportMessage = pgTable(
  "support_message",
  {
    id: text("id").primaryKey(),
    /** Same space as its ticket: every product table has one (docs.grmlin.org/modules §7). */
    spaceId: text("space_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    ticketId: text("ticket_id")
      .notNull()
      .references(() => supportTicket.id, { onDelete: "cascade" }),
    authorId: text("author_id"),
    authorName: text("author_name").notNull(),
    /** Written in Studio (you), not by the space. */
    fromStaff: boolean("from_staff").default(false).notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("support_message_ticket_id_idx").on(t.ticketId, t.createdAt),
    index("support_message_space_id_idx").on(t.spaceId),
  ]
)
