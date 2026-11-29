// ============================================================
// Billing service: the one place that reads and writes subscriptions
// ============================================================

import { randomUUID } from "node:crypto"

import { and, eq, isNull, lte, ne, or } from "drizzle-orm"

import { effectivePlan, meetsPlan } from "~/features/billing/billing-plans"
import grmlinConfig from "~grmcore/current"
import { db, schema } from "~neon/db.server"

import { findPlan } from "./plans.server"
import { paddle } from "./paddle.server"
import { polar } from "./polar.server"
import { stripe } from "./stripe.server"
import type {
  BillingProvider,
  BillingProviderName,
  SubscriptionUpdate,
} from "./types"

const PROVIDERS: Record<BillingProviderName, BillingProvider> = {
  polar,
  stripe,
  paddle,
}

/** The configured provider (or the one a subscription was bought with). */
export function provider(name?: BillingProviderName): BillingProvider | null {
  const chosen = name ?? grmlinConfig.billing.provider
  return chosen ? (PROVIDERS[chosen] ?? null) : null
}

export async function getSubscription(organizationId: string) {
  const [row] = await db()
    .select()
    .from(schema.subscription)
    .where(eq(schema.subscription.spaceId, organizationId))
    .limit(1)
  return row ?? null
}

/** The plan a workspace is on right now (free without an active subscription). */
export async function currentPlan(organizationId: string) {
  const sub = await getSubscription(organizationId)
  const planId = effectivePlan(sub, grmlinConfig.billing.freePlan)
  return { planId, plan: findPlan(planId), subscription: sub }
}

/** True when the workspace is on exactly one of these plans. */
export async function hasPlan(organizationId: string, allowed: string[]) {
  return allowed.includes((await currentPlan(organizationId)).planId)
}

/**
 * Gate a paid feature in an /api handler; same rule as <PlanGate min="…">:
 *   const locked = await requirePlan(space.id, "pro")
 *   if (locked) return locked   // 402 { error, requiredPlan }
 */
export async function requirePlan(
  organizationId: string,
  min: string
): Promise<Response | null> {
  const { planId } = await currentPlan(organizationId)
  // No billing provider configured: no tiers, nothing is locked.
  if (!grmlinConfig.billing.provider) return null
  if (meetsPlan(planId, min, grmlinConfig.billing.plans)) return null
  const name = grmlinConfig.billing.plans.find((p) => p.id === min)?.name ?? min
  return Response.json(
    { error: `This needs the ${name} plan`, requiredPlan: min },
    { status: 402 }
  )
}

export async function applyUpdate(u: SubscriptionUpdate) {
  const values = {
    provider: u.provider,
    customerId: u.customerId,
    subscriptionId: u.subscriptionId,
    plan: u.plan,
    interval: u.interval,
    status: u.status,
    currentPeriodEnd: u.currentPeriodEnd,
    cancelAtPeriodEnd: u.cancelAtPeriodEnd,
    lastEventAt: u.eventAt,
  }
  const s = schema.subscription
  await db()
    .insert(s)
    .values({ id: randomUUID(), spaceId: u.organizationId, ...values })
    .onConflictDoUpdate({
      target: s.spaceId,
      set: values,
      setWhere: and(
        // Providers don't promise delivery order: a late "active" must not
        // undo a "canceled" that happened after it.
        or(isNull(s.lastEventAt), lte(s.lastEventAt, u.eventAt)),
        // A lifetime purchase stays: the old subscription it replaced (set to
        // end) still sends events, and they must not overwrite it.
        or(
          ne(s.interval, "lifetime"),
          isNull(s.interval),
          eq(s.subscriptionId, u.subscriptionId),
          eq(s.status, "refunded")
        )
      ),
    })
}

/** A lifetime purchase was refunded in full: the plan ends (status "refunded"). */
export async function applyRefund(r: {
  subscriptionId: string
  eventAt: Date
}) {
  const s = schema.subscription
  await db()
    .update(s)
    .set({ status: "refunded", lastEventAt: r.eventAt })
    .where(eq(s.subscriptionId, r.subscriptionId))
}

/** Record an event id; false if we've already processed it (providers retry). */
export async function claimEvent(
  id: string,
  provider: BillingProviderName,
  type: string
) {
  const inserted = await db()
    .insert(schema.billingEvent)
    .values({ id: `${provider}:${id}`, provider, type })
    .onConflictDoNothing()
    .returning({ id: schema.billingEvent.id })
  return inserted.length > 0
}

/** Forget a claimed event whose processing failed, so the provider's retry runs it. */
export async function releaseEvent(id: string, provider: BillingProviderName) {
  await db()
    .delete(schema.billingEvent)
    .where(eq(schema.billingEvent.id, `${provider}:${id}`))
}
