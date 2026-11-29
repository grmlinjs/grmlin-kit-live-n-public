// Plans (grmlin.config.ts) ↔ provider product/price ids (env, by convention).
import grmlinConfig from "~grmcore/current"
import type { BillingInterval, BillingPlan } from "~grmcore/config"
import {
  planIntervals,
  productEnvKey,
  productKeys,
  type BillingProviderName,
} from "~grmcore/billing"
import { env } from "~grmcore/server/env.server"

export { productEnvKey }

export const plans = (): BillingPlan[] => grmlinConfig.billing.plans
export const findPlan = (id: string) => plans().find((p) => p.id === id)

export function productIdFor(
  provider: BillingProviderName,
  plan: string,
  interval: BillingInterval
) {
  env() // make sure local env files are loaded
  return process.env[productEnvKey(provider, plan, interval)] || null
}

/** Reverse lookup for webhooks: which plan/interval is this product or price? */
export function planForProduct(
  provider: BillingProviderName,
  productId: string
) {
  env()
  for (const plan of plans()) {
    for (const interval of planIntervals(plan)) {
      if (process.env[productEnvKey(provider, plan.id, interval)] === productId)
        return { plan: plan.id, interval }
    }
  }
  return null
}

/** Every env key the configured plans need (for Studio → Credentials). */
export const requiredProductKeys = (provider: BillingProviderName) =>
  productKeys(plans(), provider)
