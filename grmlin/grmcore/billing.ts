// ============================================================
// Billing names shared by the server, Studio and the CLI (no imports)
// ============================================================
// Each plan's price lives at the provider; its id comes from the env, by a
// fixed name, so sandbox and production ids never mix:
//   POLAR_PRODUCT_PRO_MONTHLY · STRIPE_PRICE_PRO_YEARLY · PADDLE_PRICE_PRO_LIFETIME
// `bun run grm:billing sync` creates them at the provider and writes them.
// ============================================================
import type { BillingInterval, BillingPlan } from "./config.ts"

export const BILLING_PROVIDERS = ["polar", "stripe", "paddle"] as const
export type BillingProviderName = (typeof BILLING_PROVIDERS)[number]

/** How each provider is named in the interface. */
export const PROVIDER_LABEL: Record<BillingProviderName, string> = {
  polar: "Polar",
  stripe: "Stripe",
  paddle: "Paddle",
}

/** Polar sells products (one per interval); Stripe and Paddle sell prices. */
const KIND: Record<BillingProviderName, string> = {
  polar: "PRODUCT",
  stripe: "PRICE",
  paddle: "PRICE",
}

/** e.g. ("paddle", "pro", "lifetime") → "PADDLE_PRICE_PRO_LIFETIME" */
export function productEnvKey(
  provider: BillingProviderName,
  plan: string,
  interval: BillingInterval
) {
  return `${provider.toUpperCase()}_${KIND[provider]}_${plan.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_${interval.toUpperCase()}`
}

/** What a plan can be bought as: monthly and yearly, plus lifetime when it has that price. */
export function planIntervals(plan: BillingPlan): BillingInterval[] {
  if (!plan.price) return []
  return plan.price.lifetimeCents
    ? ["monthly", "yearly", "lifetime"]
    : ["monthly", "yearly"]
}

/** The price of a plan for one interval, in cents. */
export function planCents(plan: BillingPlan, interval: BillingInterval) {
  const p = plan.price
  if (!p) return null
  return interval === "monthly"
    ? p.monthlyCents
    : interval === "yearly"
      ? p.yearlyCents
      : (p.lifetimeCents ?? null)
}

/** Every product/price env key the paid plans need, for one provider. */
export function productKeys(
  plans: BillingPlan[],
  provider: BillingProviderName
) {
  return plans.flatMap((plan) =>
    planIntervals(plan).map((interval) => ({
      plan,
      interval,
      key: productEnvKey(provider, plan.id, interval),
    }))
  )
}
