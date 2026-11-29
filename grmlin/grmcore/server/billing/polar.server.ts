// Polar adapter. Polar is the merchant of record: they collect and remit
// sales tax/VAT, so you don't. The workspace id is the Polar "external customer id".
import { createPolar, webhooks } from "@polar-sh/sdk/2026-10"

import { env } from "~grmcore/server/env.server"

import { signSpace, spaceSigOk } from "./billing-space-sig.server"
import { planForProduct } from "./plans.server"
import {
  BillingNotConfiguredError,
  UnknownProductError,
  WebhookSignatureError,
  type BillingProvider,
} from "./types"

function client() {
  const { POLAR_ACCESS_TOKEN, POLAR_ENVIRONMENT } = env()
  if (!POLAR_ACCESS_TOKEN)
    throw new BillingNotConfiguredError("POLAR_ACCESS_TOKEN is not set")
  return createPolar({
    accessToken: POLAR_ACCESS_TOKEN,
    environment: POLAR_ENVIRONMENT,
  })
}

const SUBSCRIPTION_EVENTS = new Set([
  "subscription.created",
  "subscription.updated",
  "subscription.active",
  "subscription.canceled",
  "subscription.uncanceled",
  "subscription.revoked",
  "subscription.past_due",
  "subscription.paused",
  "subscription.resumed",
])

/**
 * The space a Polar subscription or order belongs to. The customer's
 * external id is set by the server through Polar's API (with the access
 * token), so it is trusted; a space id in metadata only counts with the
 * server's signature (billing-space-sig), since metadata can come from
 * elsewhere.
 */
async function polarSpace(obj: {
  metadata?: Record<string, unknown>
  customer?: { external_id?: string | null }
}) {
  const external = obj.customer?.external_id
  if (external) return String(external)
  const id = String(obj.metadata?.organizationId ?? "")
  if (id && (await spaceSigOk(id, obj.metadata?.organizationSig))) return id
  if (id) console.warn("[billing] polar: unsigned space id in metadata, ignored")
  return ""
}

export const polar: BillingProvider = {
  name: "polar",

  async checkout({
    organizationId,
    organizationName,
    email,
    productId,
    successUrl,
    cancelUrl,
  }) {
    const checkout = await client().checkouts.create({
      products: [productId],
      external_customer_id: organizationId,
      customer_email: email,
      customer_name: organizationName,
      success_url: successUrl,
      return_url: cancelUrl,
      metadata: { organizationId, organizationSig: await signSpace(organizationId) },
    })
    return checkout.url
  },

  async portal({ organizationId }) {
    const session = await client().customerSessions.create({
      external_customer_id: organizationId,
    })
    return session.customer_portal_url
  },

  async parseWebhook(request) {
    const secret = env().POLAR_WEBHOOK_SECRET
    if (!secret)
      throw new BillingNotConfiguredError("POLAR_WEBHOOK_SECRET is not set")
    const body = await request.text()
    const headers = Object.fromEntries(
      ["webhook-id", "webhook-timestamp", "webhook-signature"].map((h) => [
        h,
        request.headers.get(h) ?? "",
      ])
    )
    let event: Awaited<ReturnType<typeof webhooks.validateEvent>>
    try {
      event = await webhooks.validateEvent(body, headers, secret)
    } catch (error) {
      if (error instanceof webhooks.PolarWebhookVerificationError)
        throw new WebhookSignatureError(error.message)
      // Signed, but a type this SDK version doesn't know: acknowledge it, or
      // Polar would retry it for nothing.
      if (error instanceof webhooks.PolarWebhookUnknownTypeError)
        return {
          eventId: headers["webhook-id"] || `unknown:${Date.now()}`,
          type: error.eventType ?? "unknown",
          update: null,
        }
      throw error
    }
    const eventId = headers["webhook-id"] || `${event.type}:${event.timestamp}`
    if (event.type === "order.paid" || event.type === "order.refunded")
      return { eventId, type: event.type, ...(await lifetimeOrder(event)) }
    if (!SUBSCRIPTION_EVENTS.has(event.type))
      return { eventId, type: event.type, update: null }

    const sub = event.data as unknown as {
      id: string
      status: string
      product_id: string
      customer_id: string
      current_period_end: string | null
      cancel_at_period_end: boolean
      metadata?: Record<string, unknown>
      customer?: { external_id?: string | null }
    }
    const organizationId = await polarSpace(sub)
    // Not one of ours (made outside the app checkout): nothing to update.
    if (!organizationId) return { eventId, type: event.type, update: null }
    const matched = planForProduct("polar", sub.product_id)
    if (!matched) throw new UnknownProductError("polar", sub.product_id)
    return {
      eventId,
      type: event.type,
      update: {
        organizationId,
        provider: "polar",
        customerId: sub.customer_id,
        subscriptionId: sub.id,
        plan: matched.plan,
        interval: matched.interval,
        // A revoked subscription has ended immediately.
        status: event.type === "subscription.revoked" ? "canceled" : sub.status,
        currentPeriodEnd: sub.current_period_end
          ? new Date(sub.current_period_end)
          : null,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
        eventAt: new Date(event.timestamp),
      },
    }
  },
}

/**
 * Lifetime plans are one-time Polar products: "order.paid" with
 * billing_reason "purchase" grants the plan for good; "order.refunded" with
 * status "refunded" (in full, not partly) ends it. Orders for subscriptions
 * are covered by the subscription events and skipped here.
 */
async function lifetimeOrder(event: {
  type: string
  timestamp: Date | string
  data: unknown
}) {
  const order = event.data as {
    id: string
    status: string
    billing_reason: string
    product_id: string | null
    customer_id: string
    metadata?: Record<string, unknown>
    customer?: { external_id?: string | null }
  }
  const eventAt = new Date(event.timestamp)
  if (order.billing_reason !== "purchase" || !order.product_id)
    return { update: null }
  if (event.type === "order.refunded")
    return order.status === "refunded"
      ? { update: null, refund: { subscriptionId: order.id, eventAt } }
      : { update: null }
  const organizationId = await polarSpace(order)
  if (!organizationId) return { update: null }
  const matched = planForProduct("polar", order.product_id)
  if (!matched) throw new UnknownProductError("polar", order.product_id)
  if (matched.interval !== "lifetime") return { update: null }
  return {
    update: {
      organizationId,
      provider: "polar" as const,
      customerId: order.customer_id,
      subscriptionId: order.id,
      plan: matched.plan,
      interval: "lifetime" as const,
      status: "active",
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      eventAt,
    },
  }
}
