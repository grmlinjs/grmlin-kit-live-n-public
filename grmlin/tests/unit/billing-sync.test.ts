// grm:billing sync against fake provider APIs: it creates what's missing,
// writes the ids, finds them again on a second run, and flags a price that
// no longer matches the config.
import { describe, expect, it } from "vitest"

import { syncBilling, type SyncDeps } from "~grmcore/billing-sync"
import type { GrmlinConfig } from "~grmcore/config"

const config = (provider: "stripe" | "paddle" | "polar") =>
  ({
    billing: {
      provider,
      currency: "USD",
      freePlan: "free",
      plans: [
        { id: "free", name: "Free", description: "", features: [] },
        {
          id: "pro",
          name: "Pro",
          description: "For a growing product",
          price: {
            monthlyCents: 1200,
            yearlyCents: 10800,
            lifetimeCents: 29900,
          },
          features: [],
        },
      ],
    },
  }) as unknown as GrmlinConfig

/** A tiny in-memory provider: what was created, and lists of it. */
function fakeStripe() {
  const prices: Record<string, unknown>[] = []
  let products = 0
  const fetch = (async (url: string, init?: RequestInit) => {
    const u = new URL(url)
    const body = Object.fromEntries(
      new URLSearchParams(String(init?.body ?? ""))
    )
    const json = (x: unknown) => new Response(JSON.stringify(x))
    if (init?.method === "POST" && u.pathname === "/v1/products")
      return json({ id: `prod_${++products}` })
    if (init?.method === "POST" && u.pathname === "/v1/prices") {
      const price = {
        id: `price_${prices.length + 1}`,
        product: body.product,
        unit_amount: Number(body.unit_amount),
        active: true,
        lookup_key: body.lookup_key,
        recurring: body["recurring[interval]"] ?? null,
      }
      prices.push(price)
      return json(price)
    }
    if (u.pathname === "/v1/prices") {
      const key = u.searchParams.get("lookup_keys[]")
      return json({ data: prices.filter((p) => p.lookup_key === key) })
    }
    const one = prices.find((p) => `/v1/prices/${p.id}` === u.pathname)
    return one ? json(one) : new Response("{}", { status: 404 })
  }) as typeof globalThis.fetch
  return { fetch, prices, products: () => products }
}

function deps(env: Record<string, string>, fetch: typeof globalThis.fetch) {
  const written: Record<string, string> = {}
  const d: SyncDeps = {
    env,
    fetch,
    write: (k, v) => {
      written[k] = v
      env[k] = v
    },
  }
  return { d, written }
}

describe("grm:billing sync", () => {
  it("Stripe: one product, three prices, ids saved; a second run keeps them", async () => {
    const stripe = fakeStripe()
    const env: Record<string, string> = { STRIPE_SECRET_KEY: "sk_test" }
    const { d, written } = deps(env, stripe.fetch)
    const first = await syncBilling(config("stripe"), d)
    expect(first.lines.map((l) => l.status)).toEqual([
      "created",
      "created",
      "created",
    ])
    expect(stripe.products()).toBe(1)
    expect(stripe.prices.map((p) => [p.unit_amount, p.recurring])).toEqual([
      [1200, "month"],
      [10800, "year"],
      [29900, null],
    ])
    expect(Object.keys(written)).toEqual([
      "STRIPE_PRICE_PRO_MONTHLY",
      "STRIPE_PRICE_PRO_YEARLY",
      "STRIPE_PRICE_PRO_LIFETIME",
    ])
    const again = await syncBilling(config("stripe"), d)
    expect(again.lines.map((l) => l.status)).toEqual(["kept", "kept", "kept"])
    expect(stripe.prices).toHaveLength(3)
    // Lost .env.local: found again by lookup key, nothing new made.
    const fresh = deps({ STRIPE_SECRET_KEY: "sk_test" }, stripe.fetch)
    const found = await syncBilling(config("stripe"), fresh.d)
    expect(found.lines.map((l) => l.status)).toEqual([
      "reused",
      "reused",
      "reused",
    ])
    expect(stripe.prices).toHaveLength(3)
  })

  it("flags a price that differs from the config", async () => {
    const stripe = fakeStripe()
    const env: Record<string, string> = { STRIPE_SECRET_KEY: "sk_test" }
    const { d } = deps(env, stripe.fetch)
    await syncBilling(config("stripe"), d)
    const changed = config("stripe")
    changed.billing.plans[1]!.price!.monthlyCents = 1500
    const r = await syncBilling(changed, d)
    expect(r.lines[0]).toMatchObject({ status: "differs" })
    expect(r.lines[0]!.note).toMatch(/1200 cents there, 1500/)
  })

  it("dry run creates and writes nothing", async () => {
    const stripe = fakeStripe()
    const { d, written } = deps({ STRIPE_SECRET_KEY: "sk_test" }, stripe.fetch)
    const r = await syncBilling(config("stripe"), { ...d, dryRun: true })
    expect(r.lines.every((l) => l.status === "would create")).toBe(true)
    expect(stripe.prices).toHaveLength(0)
    expect(written).toEqual({})
  })

  it("Paddle: a product, prices with a billing cycle (none for lifetime)", async () => {
    const made: { path: string; body: Record<string, unknown> }[] = []
    const fetch = (async (url: string, init?: RequestInit) => {
      const path = new URL(url).pathname
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as Record<string, unknown>
        made.push({ path, body })
        return new Response(
          JSON.stringify({
            data: {
              id: `${path === "/products" ? "pro" : "pri"}_${made.length}`,
              unit_price: body.unit_price,
            },
          })
        )
      }
      return new Response(JSON.stringify({ data: [] }))
    }) as typeof globalThis.fetch
    const { d, written } = deps({ PADDLE_API_KEY: "pdl_sdbx" }, fetch)
    const r = await syncBilling(config("paddle"), d)
    expect(r.lines.map((l) => l.status)).toEqual([
      "created",
      "created",
      "created",
    ])
    expect(made.map((m) => m.path)).toEqual([
      "/products",
      "/prices",
      "/prices",
      "/prices",
    ])
    expect(made[1]!.body).toMatchObject({
      unit_price: { amount: "1200", currency_code: "USD" },
      billing_cycle: { interval: "month", frequency: 1 },
    })
    expect(made[3]!.body.billing_cycle).toBeUndefined()
    expect(written.PADDLE_PRICE_PRO_LIFETIME).toBe("pri_4")
  })

  it("Polar: one product per interval, lifetime with no recurring interval", async () => {
    const made: Record<string, unknown>[] = []
    const fetch = (async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as Record<string, unknown>
        made.push(body)
        return new Response(
          JSON.stringify({
            id: `p_${made.length}`,
            is_archived: false,
            prices: body.prices,
          })
        )
      }
      return new Response(JSON.stringify({ items: [] }))
    }) as typeof globalThis.fetch
    const { d } = deps({ POLAR_ACCESS_TOKEN: "polar_oat" }, fetch)
    await syncBilling(config("polar"), d)
    expect(made.map((m) => m.recurring_interval)).toEqual([
      "month",
      "year",
      null,
    ])
  })

  it("says what's missing without a key", async () => {
    const { d } = deps({}, fakeStripe().fetch)
    await expect(syncBilling(config("stripe"), d)).rejects.toThrow(
      /STRIPE_SECRET_KEY is not set/
    )
  })
})
