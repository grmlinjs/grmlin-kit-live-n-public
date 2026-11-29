import type { BillingProviderName } from "~grmcore/billing"
import type { BillingInterval } from "~grmcore/config"

export type { BillingProviderName }

/** What a verified webhook tells us about one workspace's subscription. */
export type SubscriptionUpdate = {
  organizationId: string
  provider: BillingProviderName
  customerId: string | null
  subscriptionId: string
  plan: string
  interval: BillingInterval | null
  status: string
  currentPeriodEnd: Date | null
  cancelAtPeriodEnd: boolean
  /** When the provider created the event. Webhooks can arrive out of order;
   * an older event never overwrites a newer one. */
  eventAt: Date
}

export type VerifiedWebhook = {
  /** Provider event id, for idempotency. */
  eventId: string
  type: string
  /** Null for events we don't act on. */
  update: SubscriptionUpdate | null
  /**
   * A one-time (lifetime) purchase was refunded in full: the plan ends.
   * `subscriptionId` is what the purchase was saved under (order, payment
   * or transaction id).
   */
  refund?: { subscriptionId: string; eventAt: Date }
}

export interface BillingProvider {
  name: BillingProviderName
  checkout(input: {
    organizationId: string
    organizationName: string
    email: string
    productId: string
    /** A lifetime plan: one payment, no subscription. */
    oneTime: boolean
    successUrl: string
    cancelUrl: string
    customerId: string | null
  }): Promise<string>
  portal(input: {
    organizationId: string
    customerId: string | null
    returnUrl: string
  }): Promise<string>
  /** Verify the signature and parse; throws WebhookSignatureError when invalid. */
  parseWebhook(request: Request): Promise<VerifiedWebhook>
}

export class WebhookSignatureError extends Error {}

/**
 * A subscription for one of our spaces, on a product/price id no plan
 * matches (its env key is missing or wrong). Answered with a 500 so the
 * provider retries: once the id is set, the retry applies it.
 */
export class UnknownProductError extends Error {
  constructor(provider: BillingProviderName, productId: string) {
    super(
      `${provider} product ${productId} matches no plan in grmlin.config.ts → billing.plans. Set its id (Studio → Credentials); the provider's retry will then apply it.`
    )
  }
}
export class BillingNotConfiguredError extends Error {}
