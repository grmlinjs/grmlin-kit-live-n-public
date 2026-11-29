// ============================================================
// Billing: one subscription per workspace (tenant)
// ============================================================
// Written only by verified webhooks (grmcore/server/billing). The app reads it to
// show the plan and gate paid features. No row = the free plan.
// ============================================================

import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { organization } from "./auth"

export const subscription = pgTable(
  "subscription",
  {
    id: text("id").primaryKey(),
    /** The space (tenant) this plan belongs to: one subscription per space. */
    spaceId: text("space_id")
      .notNull()
      .unique()
      .references(() => organization.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(), // "polar" | "stripe"
    customerId: text("customer_id"),
    subscriptionId: text("subscription_id").notNull(),
    plan: text("plan").notNull(), // BillingPlan.id
    interval: text("interval"), // "monthly" | "yearly"
    // active | trialing | past_due | canceled | incomplete | unpaid | revoked …
    status: text("status").notNull(),
    currentPeriodEnd: timestamp("current_period_end"),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false).notNull(),
    /** Created-at of the webhook event this row reflects (out-of-order guard). */
    lastEventAt: timestamp("last_event_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [index("subscription_subscription_id_idx").on(t.subscriptionId)]
)

/** Webhook events already processed (providers retry; never apply one twice). */
export const billingEvent = pgTable("billing_event", {
  id: text("id").primaryKey(), // provider event id
  provider: text("provider").notNull(),
  type: text("type").notNull(),
  receivedAt: timestamp("received_at").defaultNow().notNull(),
})
