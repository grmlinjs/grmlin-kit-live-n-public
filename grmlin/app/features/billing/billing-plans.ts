// ============================================================
// Plan rules shared by the browser and the server
// ============================================================
// Plans are ranked by their order in grmlin.config.ts → billing.plans (first =
// lowest). "At least pro" means pro or any plan listed after it, so adding a
// higher plan later never locks its users out of lower-plan features.
// ============================================================
import type { BillingPlan } from "~grmcore/config"

/** Subscription statuses that unlock the paid plan. */
export const ACTIVE_STATUSES = new Set(["active", "trialing"])

/** Subscription statuses that are over for good ("refunded": a lifetime purchase paid back). */
export const ENDED_STATUSES = new Set([
  "canceled",
  "incomplete_expired",
  "refunded",
])

/**
 * May this space start a new checkout? Only with no subscription or an ended
 * one. Anything else (active, trialing, past_due, unpaid, incomplete) is
 * still a live subscription at the provider: change or fix it in their
 * portal, or a second checkout would bill the space twice.
 */
export const mayStartCheckout = (
  subscription:
    | { status: string; interval?: string | null; cancelAtPeriodEnd?: boolean }
    | null
    | undefined,
  /** Buying lifetime is also fine while a subscription is set to end. */
  interval?: string
) =>
  !subscription ||
  ENDED_STATUSES.has(subscription.status) ||
  (interval === "lifetime" &&
    subscription.interval !== "lifetime" &&
    Boolean(subscription.cancelAtPeriodEnd))

/** The plan a workspace is on, given its subscription row (or none). */
export function effectivePlan(
  subscription: { plan: string; status: string } | null | undefined,
  freePlan: string
) {
  return subscription && ACTIVE_STATUSES.has(subscription.status)
    ? subscription.plan
    : freePlan
}

/**
 * Is `current` the `min` plan or higher? A plan no longer in the config
 * (removed or renamed) ranks lowest: it keeps free features, nothing more.
 */
export function meetsPlan(current: string, min: string, plans: BillingPlan[]) {
  const rank = (id: string) => plans.findIndex((p) => p.id === id)
  const have = Math.max(0, rank(current))
  const need = rank(min)
  if (need < 0) throw new Error(`Unknown plan "${min}" (grmlin.config.ts)`)
  return have >= need
}
