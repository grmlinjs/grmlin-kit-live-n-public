// Lifetime plans on every provider, and Paddle's webhooks: real signatures,
// the adapters' parsing, and what the handler applies. No database.
import { createHmac } from "node:crypto"

import Stripe from "stripe"
import { beforeEach, describe, expect, it, vi } from "vitest"

const ENV = {
  APP_URL: "https://app.example",
  STRIPE_SECRET_KEY: "sk_test_unit",
  STRIPE_WEBHOOK_SECRET: "whsec_unit_stripe",
  POLAR_ACCESS_TOKEN: "polar_unit",
  POLAR_WEBHOOK_SECRET: "polar_unit_secret",
  PADDLE_API_KEY: "pdl_sdbx_unit",
  PADDLE_WEBHOOK_SECRET: "pdl_ntfset_unit",
  PADDLE_ENVIRONMENT: "sandbox",
  BETTER_AUTH_SECRET: "x".repeat(32),
}
vi.mock("~grmcore/server/env.server", () => ({ env: () => ENV }))
vi.mock("~grmcore/server/monitoring/report.server", () => ({
  reportError: vi.fn(async () => {}),
}))
vi.mock("~grmcore/server/billing/service.server", async (original) => ({
  ...(await original<object>()),
  claimEvent: vi.fn(async () => true),
  releaseEvent: vi.fn(async () => {}),
  applyUpdate: vi.fn(async () => {}),
  applyRefund: vi.fn(async () => {}),
}))

const service = await import("~grmcore/server/billing/service.server")
const { billingWebhook } =
  await import("~grmcore/server/api/handlers/billing.server")
const { verifyPaddleSignature } =
  await import("~grmcore/server/billing/paddle.server")
const { mayStartCheckout } = await import("~/features/billing/billing-plans")
const { planIntervals, productEnvKey } = await import("~grmcore/billing")
const { signSpace } =
  await import("~grmcore/server/billing/billing-space-sig.server")
/** custom_data as the server's checkout writes it: the space id, signed. */
const signed = async (organizationId: string) => ({
  organizationId,
  organizationSig: await signSpace(organizationId),
})

process.env.STRIPE_PRICE_PRO_LIFETIME = "price_pro_life"
process.env.POLAR_PRODUCT_PRO_LIFETIME = "prod_pro_life"
process.env.PADDLE_PRICE_PRO_MONTHLY = "pri_pro_monthly"
process.env.PADDLE_PRICE_PRO_LIFETIME = "pri_pro_life"

const now = () => Math.floor(Date.now() / 1000)

beforeEach(() => {
  vi.mocked(service.applyUpdate).mockClear()
  vi.mocked(service.applyRefund).mockClear()
})

function paddleRequest(
  event: object,
  ts = now(),
  secret = ENV.PADDLE_WEBHOOK_SECRET
) {
  const body = JSON.stringify(event)
  const h1 = createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex")
  return new Request("https://x.dev/api/webhooks/paddle", {
    method: "POST",
    headers: { "paddle-signature": `ts=${ts};h1=${h1}` },
    body,
  })
}

const paddleEvent = (event_type: string, data: object) => ({
  event_id: `evt_${Math.random()}`,
  event_type,
  occurred_at: new Date().toISOString(),
  data,
})

describe("lifetime plans", () => {
  it("are a third interval only for plans with lifetimeCents", () => {
    const base = { id: "pro", name: "Pro", description: "", features: [] }
    expect(
      planIntervals({ ...base, price: { monthlyCents: 1, yearlyCents: 2 } })
    ).toEqual(["monthly", "yearly"])
    expect(
      planIntervals({
        ...base,
        price: { monthlyCents: 1, yearlyCents: 2, lifetimeCents: 3 },
      })
    ).toEqual(["monthly", "yearly", "lifetime"])
    expect(productEnvKey("paddle", "pro", "lifetime")).toBe(
      "PADDLE_PRICE_PRO_LIFETIME"
    )
  })

  it("can be bought while a subscription is set to end, never twice", () => {
    const ending = {
      status: "active",
      interval: "monthly",
      cancelAtPeriodEnd: true,
    }
    expect(mayStartCheckout(ending, "lifetime")).toBe(true)
    expect(mayStartCheckout(ending, "monthly")).toBe(false)
    expect(
      mayStartCheckout({ status: "active", interval: "monthly" }, "lifetime")
    ).toBe(false)
    expect(
      mayStartCheckout(
        { status: "active", interval: "lifetime", cancelAtPeriodEnd: true },
        "lifetime"
      )
    ).toBe(false)
    // A refunded lifetime plan has ended: buying again is fine.
    expect(mayStartCheckout({ status: "refunded" }, "lifetime")).toBe(true)
  })

  it("Stripe: a paid one-time checkout grants the plan; a full refund ends it", async () => {
    const stripe = new Stripe(ENV.STRIPE_SECRET_KEY)
    const send = (event: object) => {
      const payload = JSON.stringify(event)
      const signature = stripe.webhooks.generateTestHeaderString({
        payload,
        secret: ENV.STRIPE_WEBHOOK_SECRET,
      })
      return billingWebhook(
        new Request("https://x.dev/api/webhooks/stripe", {
          method: "POST",
          headers: { "stripe-signature": signature },
          body: payload,
        })
      )
    }
    await send({
      id: "evt_life_1",
      object: "event",
      type: "checkout.session.completed",
      created: now(),
      data: {
        object: {
          id: "cs_1",
          object: "checkout.session",
          mode: "payment",
          payment_status: "paid",
          payment_intent: "pi_1",
          customer: "cus_9",
          metadata: { organizationId: "space_1", priceId: "price_pro_life" },
        },
      },
    })
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: "space_1",
        provider: "stripe",
        plan: "pro",
        interval: "lifetime",
        status: "active",
        subscriptionId: "pi_1",
        currentPeriodEnd: null,
      })
    )
    await send({
      id: "evt_life_2",
      object: "event",
      type: "charge.refunded",
      created: now(),
      data: {
        object: {
          id: "ch_1",
          object: "charge",
          refunded: true,
          payment_intent: "pi_1",
        },
      },
    })
    expect(service.applyRefund).toHaveBeenCalledWith(
      expect.objectContaining({ subscriptionId: "pi_1" })
    )
    // A partial refund keeps the plan.
    vi.mocked(service.applyRefund).mockClear()
    await send({
      id: "evt_life_3",
      object: "event",
      type: "charge.refunded",
      created: now(),
      data: {
        object: {
          id: "ch_1",
          object: "charge",
          refunded: false,
          payment_intent: "pi_1",
        },
      },
    })
    expect(service.applyRefund).not.toHaveBeenCalled()
  })

  it("Polar: a paid purchase order grants the plan; a refunded one ends it", async () => {
    const send = (event: object, id: string) => {
      const payload = JSON.stringify(event)
      const ts = String(now())
      const sig = createHmac("sha256", ENV.POLAR_WEBHOOK_SECRET)
        .update(`${id}.${ts}.${payload}`)
        .digest("base64")
      return billingWebhook(
        new Request("https://x.dev/api/webhooks/polar", {
          method: "POST",
          headers: {
            "webhook-id": id,
            "webhook-timestamp": ts,
            "webhook-signature": `v1,${sig}`,
          },
          body: payload,
        })
      )
    }
    const order = (status: string) => ({
      id: "ord_1",
      status,
      billing_reason: "purchase",
      product_id: "prod_pro_life",
      customer_id: "pcus_1",
      customer: { external_id: "space_3" },
      metadata: {},
    })
    await send(
      {
        type: "order.paid",
        timestamp: new Date().toISOString(),
        data: order("paid"),
      },
      "msg_life_1"
    )
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: "space_3",
        provider: "polar",
        interval: "lifetime",
        subscriptionId: "ord_1",
      })
    )
    await send(
      {
        type: "order.refunded",
        timestamp: new Date().toISOString(),
        data: order("refunded"),
      },
      "msg_life_2"
    )
    expect(service.applyRefund).toHaveBeenCalledWith(
      expect.objectContaining({ subscriptionId: "ord_1" })
    )
  })
})

describe("Paddle webhooks", () => {
  it("check the signature: right secret, recent, any of several h1", async () => {
    const body = '{"a":1}'
    const ts = now()
    const h1 = createHmac("sha256", "s").update(`${ts}:${body}`).digest("hex")
    expect(await verifyPaddleSignature(`ts=${ts};h1=${h1}`, body, "s")).toBe(
      true
    )
    expect(
      await verifyPaddleSignature(`ts=${ts};h1=bad;h1=${h1}`, body, "s")
    ).toBe(true)
    expect(
      await verifyPaddleSignature(`ts=${ts};h1=${h1}`, body, "other")
    ).toBe(false)
    expect(
      await verifyPaddleSignature(`ts=${ts};h1=${h1}`, '{"a":2}', "s")
    ).toBe(false)
    // An old signature (a replay) is refused.
    const old = ts - 3600
    const h1old = createHmac("sha256", "s")
      .update(`${old}:${body}`)
      .digest("hex")
    expect(
      await verifyPaddleSignature(`ts=${old};h1=${h1old}`, body, "s")
    ).toBe(false)
  })

  it("refuse a forged request with 403", async () => {
    const req = paddleRequest(
      paddleEvent("subscription.updated", {}),
      now(),
      "wrong"
    )
    expect((await billingWebhook(req)).status).toBe(403)
  })

  it("apply a subscription, with cancel-at-period-end from the scheduled change", async () => {
    const res = await billingWebhook(
      paddleRequest(
        paddleEvent("subscription.updated", {
          id: "sub_p1",
          status: "active",
          customer_id: "ctm_1",
          custom_data: await signed("space_4"),
          items: [{ price: { id: "pri_pro_monthly" } }],
          current_billing_period: { ends_at: "2026-12-27T00:00:00Z" },
          scheduled_change: { action: "cancel" },
        })
      )
    )
    expect(await res.json()).toEqual({ received: true, applied: true })
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: "space_4",
        provider: "paddle",
        plan: "pro",
        interval: "monthly",
        customerId: "ctm_1",
        cancelAtPeriodEnd: true,
        currentPeriodEnd: new Date("2026-12-27T00:00:00Z"),
      })
    )
  })

  it("grant lifetime on a completed one-time transaction, end it on an approved full refund", async () => {
    await billingWebhook(
      paddleRequest(
        paddleEvent("transaction.completed", {
          id: "txn_1",
          status: "completed",
          customer_id: "ctm_2",
          subscription_id: null,
          custom_data: await signed("space_5"),
          items: [{ price: { id: "pri_pro_life" } }],
        })
      )
    )
    expect(service.applyUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: "space_5",
        interval: "lifetime",
        subscriptionId: "txn_1",
        status: "active",
      })
    )
    // A subscription's own transactions are left to the subscription events.
    vi.mocked(service.applyUpdate).mockClear()
    await billingWebhook(
      paddleRequest(
        paddleEvent("transaction.completed", {
          id: "txn_2",
          status: "completed",
          customer_id: "ctm_2",
          subscription_id: "sub_p1",
          custom_data: await signed("space_5"),
          items: [{ price: { id: "pri_pro_monthly" } }],
        })
      )
    )
    expect(service.applyUpdate).not.toHaveBeenCalled()
    await billingWebhook(
      paddleRequest(
        paddleEvent("adjustment.updated", {
          action: "refund",
          status: "approved",
          type: "full",
          transaction_id: "txn_1",
        })
      )
    )
    expect(service.applyRefund).toHaveBeenCalledWith(
      expect.objectContaining({ subscriptionId: "txn_1" })
    )
  })

  it("answer 500 for a price no plan matches (so Paddle retries)", async () => {
    const res = await billingWebhook(
      paddleRequest(
        paddleEvent("subscription.created", {
          id: "sub_x",
          status: "active",
          customer_id: "ctm_3",
          custom_data: await signed("space_6"),
          items: [{ price: { id: "pri_unknown" } }],
        })
      )
    )
    expect(res.status).toBe(500)
  })
})

describe("paddle: the space id must be the server's", () => {
  it("ignores a webhook whose custom_data names a space without the server's signature", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const forged = (custom_data: object) => ({
      event_id: `evt_forged_${Math.random()}`,
      event_type: "subscription.activated",
      occurred_at: new Date().toISOString(),
      data: {
        id: "sub_attacker",
        status: "active",
        customer_id: "ctm_attacker",
        custom_data,
        items: [{ price: { id: "pri_pro_monthly" } }],
        current_billing_period: { ends_at: "2027-01-01T00:00:00Z" },
        scheduled_change: null,
      },
    })
    for (const data of [
      { organizationId: "space_victim" },
      { organizationId: "space_victim", organizationSig: "0".repeat(64) },
      {
        organizationId: "space_victim",
        organizationSig: await signSpace("space_attacker"),
      },
    ]) {
      const res = await billingWebhook(paddleRequest(forged(data)))
      expect(res.status).toBe(200)
    }
    expect(service.applyUpdate).not.toHaveBeenCalled()
  })
})
