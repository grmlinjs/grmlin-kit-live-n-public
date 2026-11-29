// Stripe adapter. With Stripe you are the merchant of record: tax, invoicing
// and compliance are on you (Stripe Tax can help). The workspace id travels in
// subscription metadata.
import Stripe from "stripe"

import { env } from "~grmcore/server/env.server"

import { planForProduct } from "./plans.server"
import {
  BillingNotConfiguredError,
  UnknownProductError,
  WebhookSignatureError,
  type BillingProvider,
} from "./types"

function client() {
  const key = env().STRIPE_SECRET_KEY
  if (!key) throw new BillingNotConfiguredError("STRIPE_SECRET_KEY is not set")
  return new Stripe(key)
}

const SUBSCRIPTION_EVENTS = new Set([
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
])

/** One-time (lifetime) purchases: paid (now, or later for bank payments), and refunds. */
const LIFETIME_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "charge.refunded",
])

function lifetimeEvent(event: Stripe.Event) {
  const eventAt = new Date(event.created * 1000)
  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge
    const intent =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id
    // Only a full refund ends the plan.
    return charge.refunded && intent
      ? { update: null, refund: { subscriptionId: intent, eventAt } }
      : { update: null }
  }
  const session = event.data.object as Stripe.Checkout.Session
  // Subscription checkouts are covered by the subscription events; a bank
  // payment that hasn't cleared yet comes back as async_payment_succeeded.
  if (session.mode !== "payment" || session.payment_status !== "paid")
    return { update: null }
  const organizationId = session.metadata?.organizationId
  const priceId = session.metadata?.priceId
  const intent =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id
  if (!organizationId || !priceId || !intent) return { update: null }
  const matched = planForProduct("stripe", priceId)
  if (!matched) throw new UnknownProductError("stripe", priceId)
  if (matched.interval !== "lifetime") return { update: null }
  return {
    update: {
      organizationId,
      provider: "stripe" as const,
      customerId:
        typeof session.customer === "string"
          ? session.customer
          : (session.customer?.id ?? null),
      subscriptionId: intent,
      plan: matched.plan,
      interval: "lifetime" as const,
      status: "active",
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      eventAt,
    },
  }
}

export const stripe: BillingProvider = {
  name: "stripe",

  async checkout({
    organizationId,
    email,
    productId,
    oneTime,
    successUrl,
    cancelUrl,
    customerId,
  }) {
    // Lifetime: one payment. The price id and space ride along in metadata,
    // so the webhook knows what was bought without another API call.
    if (oneTime) {
      const session = await client().checkout.sessions.create({
        mode: "payment",
        line_items: [{ price: productId, quantity: 1 }],
        success_url: successUrl,
        cancel_url: cancelUrl,
        client_reference_id: organizationId,
        ...(customerId
          ? { customer: customerId }
          : { customer_email: email, customer_creation: "always" }),
        metadata: { organizationId, priceId: productId },
        payment_intent_data: {
          metadata: { organizationId, priceId: productId },
        },
        allow_promotion_codes: true,
      })
      if (!session.url) throw new Error("Stripe did not return a checkout URL")
      return session.url
    }
    const session = await client().checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: productId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: organizationId,
      ...(customerId ? { customer: customerId } : { customer_email: email }),
      subscription_data: { metadata: { organizationId } },
      allow_promotion_codes: true,
    })
    if (!session.url) throw new Error("Stripe did not return a checkout URL")
    return session.url
  },

  async portal({ customerId, returnUrl }) {
    if (!customerId) throw new Error("This space has no Stripe customer yet")
    const session = await client().billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    })
    return session.url
  },

  async parseWebhook(request) {
    const secret = env().STRIPE_WEBHOOK_SECRET
    if (!secret)
      throw new BillingNotConfiguredError("STRIPE_WEBHOOK_SECRET is not set")
    const body = await request.text()
    let event: Stripe.Event
    try {
      event = await client().webhooks.constructEventAsync(
        body,
        request.headers.get("stripe-signature") ?? "",
        secret
      )
    } catch (error) {
      throw new WebhookSignatureError((error as Error).message)
    }
    if (LIFETIME_EVENTS.has(event.type))
      return { eventId: event.id, type: event.type, ...lifetimeEvent(event) }
    if (!SUBSCRIPTION_EVENTS.has(event.type))
      return { eventId: event.id, type: event.type, update: null }

    const sub = event.data.object as Stripe.Subscription
    const item = sub.items.data[0]
    const organizationId = sub.metadata?.organizationId
    // Not one of ours (made outside the app checkout): nothing to update.
    if (!organizationId || !item)
      return { eventId: event.id, type: event.type, update: null }
    const matched = planForProduct("stripe", item.price.id)
    if (!matched) throw new UnknownProductError("stripe", item.price.id)
    // Newer API versions keep the period on the item; older ones on the subscription.
    const periodEnd =
      (item as unknown as { current_period_end?: number }).current_period_end ??
      (sub as unknown as { current_period_end?: number }).current_period_end
    return {
      eventId: event.id,
      type: event.type,
      update: {
        organizationId,
        provider: "stripe",
        customerId:
          typeof sub.customer === "string" ? sub.customer : sub.customer.id,
        subscriptionId: sub.id,
        plan: matched.plan,
        interval: matched.interval,
        status:
          event.type === "customer.subscription.deleted"
            ? "canceled"
            : sub.status,
        currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
        eventAt: new Date(event.created * 1000),
      },
    }
  },
}
