// Billing webhooks end to end, minus the database: real Stripe and Polar
// signatures, the adapters' parsing, and what the handler answers.
import { createHmac } from "node:crypto"

import Stripe from "stripe"
import { beforeEach, describe, expect, it, vi } from "vitest"

const ENV = {
  STRIPE_SECRET_KEY: "sk_test_unit",
  STRIPE_WEBHOOK_SECRET: "whsec_unit_stripe",
  POLAR_ACCESS_TOKEN: "polar_unit",
  POLAR_WEBHOOK_SECRET: "polar_unit_secret",
}
vi.mock("~grmcore/server/env.server", () => ({ env: () => ENV }))
vi.mock("~grmcore/server/monitoring/report.server", () => ({
  reportError: vi.fn(async () => {}),
}))
const claimed = new Set<string>()
vi.mock("~grmcore/server/billing/service.server", async (original) => ({
  ...(await original<object>()),
  claimEvent: vi.fn(async (id: string, p: string) => {
    const key = `${p}:${id}`
    if (claimed.has(key)) return false
    claimed.add(key)
    return true
  }),
  releaseEvent: vi.fn(async () => {}),
  applyUpdate: vi.fn(async () => {}),
}))

const service = await import("~grmcore/server/billing/service.server")
const { billingWebhook } =
  await import("~grmcore/server/api/handlers/billing.server")

// planForProduct reads product/price ids from process.env.
process.env.STRIPE_PRICE_PRO_MONTHLY = "price_pro_monthly"
process.env.POLAR_PRODUCT_PRO_YEARLY = "prod_pro_yearly"

const now = () => Math.floor(Date.now() / 1000)

function stripeRequest(event: object, secret = ENV.STRIPE_WEBHOOK_SECRET) {
  const payload = JSON.stringify(event)
  const signature = new Stripe(
    ENV.STRIPE_SECRET_KEY
  ).webhooks.generateTestHeaderString({ payload, secret })
  return new Request("https://x.dev/api/webhooks/stripe", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  })
}

const stripeEvent = (id: string, price: string, extra: object = {}) => ({
  id,
  object: "event",
  type: "customer.subscription.updated",
  created: now(),
  data: {
    object: {
      id: "sub_1",
      object: "subscription",
      status: "past_due",
      customer: "cus_1",
      cancel_at_period_end: false,
      metadata: { organizationId: "space_1" },
      items: {
        data: [{ price: { id: price }, current_period_end: now() + 86400 }],
      },
      ...extra,
    },
  },
})

function polarRequest(event: object, id: string) {
  const payload = JSON.stringify(event)
  const ts = String(now())
  const sig = createHmac("sha256", ENV.POLAR_WEBHOOK_SECRET)
    .update(`${id}.${ts}.${payload}`)
    .digest("base64")
  return new Request("https://x.dev/api/webhooks/polar", {
    method: "POST",
    headers: {
      "webhook-id": id,
      "webhook-timestamp": ts,
      "webhook-signature": `v1,${sig}`,
    },
    body: payload,
  })
}

beforeEach(() => {
  claimed.clear()
  vi.mocked(service.applyUpdate).mockClear()
  vi.mocked(service.claimEvent).mockClear()
})

describe("Stripe webhooks", () => {
  it("apply a subscription change once, ignoring the retry", async () => {
    const event = stripeEvent("evt_1", "price_pro_monthly")
    const first = await billingWebhook(stripeRequest(event))
    expect(await first.json()).toEqual({ received: true, applied: true })
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: "space_1",
        provider: "stripe",
        customerId: "cus_1",
        plan: "pro",
        interval: "monthly",
        status: "past_due",
      })
    )
    const retry = await billingWebhook(stripeRequest(event))
    expect(await retry.json()).toEqual({ received: true, duplicate: true })
    expect(service.applyUpdate).toHaveBeenCalledTimes(1)
  })

  it("refuse a bad signature", async () => {
    const res = await billingWebhook(
      stripeRequest(stripeEvent("evt_2", "price_pro_monthly"), "whsec_wrong")
    )
    expect(res.status).toBe(403)
    expect(service.claimEvent).not.toHaveBeenCalled()
  })

  it("answer 500 for a price no plan matches, without claiming it, so the retry can apply it", async () => {
    const res = await billingWebhook(
      stripeRequest(stripeEvent("evt_3", "price_unknown"))
    )
    expect(res.status).toBe(500)
    expect(service.claimEvent).not.toHaveBeenCalled()
  })

  it("acknowledge subscriptions that aren't one of our spaces'", async () => {
    const res = await billingWebhook(
      stripeRequest(stripeEvent("evt_4", "price_unknown", { metadata: {} }))
    )
    expect(await res.json()).toEqual({ received: true, applied: false })
  })

  it("record a deleted subscription as canceled", async () => {
    const event = {
      ...stripeEvent("evt_5", "price_pro_monthly"),
      type: "customer.subscription.deleted",
    }
    await billingWebhook(stripeRequest(event))
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ status: "canceled" })
    )
  })
})

describe("Polar webhooks", () => {
  const polarEvent = (type: string, product: string) => ({
    type,
    timestamp: new Date().toISOString(),
    data: {
      id: "psub_1",
      status: "active",
      product_id: product,
      customer_id: "pcus_1",
      current_period_end: null,
      cancel_at_period_end: false,
      customer: { external_id: "space_2" },
    },
  })

  it("apply a subscription change", async () => {
    const res = await billingWebhook(
      polarRequest(
        polarEvent("subscription.active", "prod_pro_yearly"),
        "msg_1"
      )
    )
    expect(await res.json()).toEqual({ received: true, applied: true })
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: "space_2",
        provider: "polar",
        plan: "pro",
        interval: "yearly",
      })
    )
  })

  it("record a revoked subscription as canceled", async () => {
    await billingWebhook(
      polarRequest(
        polarEvent("subscription.revoked", "prod_pro_yearly"),
        "msg_2"
      )
    )
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ status: "canceled" })
    )
  })

  it("answer 500 for an unknown product, and acknowledge unknown event types", async () => {
    const unknownProduct = await billingWebhook(
      polarRequest(polarEvent("subscription.updated", "prod_nope"), "msg_3")
    )
    expect(unknownProduct.status).toBe(500)
    const unknownType = await billingWebhook(
      polarRequest(polarEvent("something.new", "prod_pro_yearly"), "msg_4")
    )
    expect(await unknownType.json()).toEqual({ received: true, applied: false })
  })

  it("refuse a forged signature", async () => {
    const req = polarRequest(
      polarEvent("subscription.active", "prod_pro_yearly"),
      "msg_5"
    )
    req.headers.set("webhook-signature", "v1,Zm9yZ2Vk")
    expect((await billingWebhook(req)).status).toBe(403)
  })
})
