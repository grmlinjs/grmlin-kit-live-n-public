// ============================================================
// bun run grm:billing sync: your plans, created at the billing provider
// ============================================================
// Reads grmlin.config.ts → billing (provider, currency, plans and prices) and,
// for every paid plan and interval (monthly, yearly, lifetime when it has a
// lifetimeCents price), makes sure the provider sells it:
//   - its id is in .env.local and the provider still has it → kept
//   - the provider has one we made before (tagged grmlin_key) → reused
//   - otherwise → created
// and writes the id to .env.local (POLAR_PRODUCT_PRO_MONTHLY, …). Safe to run
// again. Prices at the provider can't be edited: if one differs from the
// config it says so, and you make a new one (see the message).
//
// Use sandbox/test keys first. The same run against production keys creates
// the live ones; put those ids in production's env (bun run grm:deploy:env).
// ============================================================
import { planCents, productKeys, PROVIDER_LABEL } from "./billing.ts"
import type { BillingInterval, BillingPlan, GrmlinConfig } from "./config.ts"

type Fetch = typeof fetch

export type SyncDeps = {
  /** The env to read keys and existing ids from (.env.local). */
  env: Record<string, string | undefined>
  fetch: Fetch
  /** Save one id (to .env.local). Not called with dryRun. */
  write: (key: string, value: string) => void
  dryRun?: boolean
}

export type SyncLine = {
  key: string
  label: string
  status: "kept" | "reused" | "created" | "would create" | "differs"
  id?: string
  note?: string
}

/** A tag on everything we create, so a second run finds it again. */
const tag = (plan: BillingPlan, interval: BillingInterval) =>
  `${plan.id}:${interval}`

const label = (plan: BillingPlan, interval: BillingInterval) =>
  `${plan.name} · ${interval}`

class SyncError extends Error {}

async function call<T>(
  f: Fetch,
  url: string,
  init: RequestInit,
  who: string
): Promise<T> {
  const res = await f(url, init)
  const text = await res.text()
  if (!res.ok)
    throw new SyncError(`${who} answered ${res.status}: ${text.slice(0, 300)}`)
  return JSON.parse(text) as T
}

// ── Stripe: one product per plan, one price per interval ─────

async function syncStripe(config: GrmlinConfig, d: SyncDeps) {
  const key = d.env.STRIPE_SECRET_KEY
  if (!key) throw new SyncError("STRIPE_SECRET_KEY is not set (.env.local).")
  const stripe = <T>(path: string, body?: Record<string, string>) =>
    call<T>(
      d.fetch,
      `https://api.stripe.com/v1${path}`,
      body
        ? {
            method: "POST",
            headers: {
              Authorization: `Bearer ${key}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams(body).toString(),
          }
        : { headers: { Authorization: `Bearer ${key}` } },
      "Stripe"
    )
  type Price = {
    id: string
    product: string
    unit_amount: number | null
    active: boolean
  }
  const lookup = (plan: BillingPlan, interval: BillingInterval) =>
    `grmlin_${plan.id}_${interval}`
  const products = new Map<string, string>()
  const lines: SyncLine[] = []
  for (const { plan, interval, key: envKey } of productKeys(
    config.billing.plans,
    "stripe"
  )) {
    const cents = planCents(plan, interval)!
    const line = { key: envKey, label: label(plan, interval) }
    let price: Price | null = null
    let status: SyncLine["status"] = "kept"
    if (d.env[envKey])
      price = await stripe<Price>(`/prices/${d.env[envKey]}`).catch(() => null)
    if (!price?.active) {
      status = "reused"
      const found = await stripe<{ data: Price[] }>(
        `/prices?active=true&lookup_keys[]=${lookup(plan, interval)}`
      )
      price = found.data[0] ?? null
    }
    if (price) products.set(plan.id, price.product)
    if (!price) {
      status = d.dryRun ? "would create" : "created"
      if (!d.dryRun) {
        let product = products.get(plan.id)
        if (!product) {
          product = (
            await stripe<{ id: string }>("/products", {
              name: plan.name,
              description: plan.description,
              "metadata[grmlin_plan]": plan.id,
            })
          ).id
          products.set(plan.id, product)
        }
        price = await stripe<Price>("/prices", {
          product,
          currency: config.billing.currency.toLowerCase(),
          unit_amount: String(cents),
          lookup_key: lookup(plan, interval),
          nickname: label(plan, interval),
          "metadata[grmlin_key]": tag(plan, interval),
          ...(interval === "lifetime"
            ? {}
            : {
                "recurring[interval]":
                  interval === "monthly" ? "month" : "year",
              }),
        })
      }
    }
    lines.push(result(line, status, price?.id, price?.unit_amount, cents, d))
  }
  return lines
}

// ── Polar: one product per plan and interval ─────────────────

async function syncPolar(config: GrmlinConfig, d: SyncDeps) {
  const token = d.env.POLAR_ACCESS_TOKEN
  if (!token) throw new SyncError("POLAR_ACCESS_TOKEN is not set (.env.local).")
  const base =
    d.env.POLAR_ENVIRONMENT === "production"
      ? "https://api.polar.sh"
      : "https://sandbox-api.polar.sh"
  const polar = <T>(path: string, body?: unknown) =>
    call<T>(
      d.fetch,
      `${base}/v1${path}`,
      {
        method: body ? "POST" : "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      },
      "Polar"
    )
  type Product = {
    id: string
    is_archived: boolean
    metadata?: Record<string, unknown>
    prices: { price_amount?: number }[]
  }
  const all = (
    await polar<{ items: Product[] }>("/products/?limit=100&is_archived=false")
  ).items
  const lines: SyncLine[] = []
  for (const { plan, interval, key: envKey } of productKeys(
    config.billing.plans,
    "polar"
  )) {
    const cents = planCents(plan, interval)!
    const line = { key: envKey, label: label(plan, interval) }
    let product = all.find((p) => p.id === d.env[envKey] && !p.is_archived)
    let status: SyncLine["status"] = "kept"
    if (!product) {
      status = "reused"
      product = all.find((p) => p.metadata?.grmlin_key === tag(plan, interval))
    }
    if (!product) {
      status = d.dryRun ? "would create" : "created"
      if (!d.dryRun)
        product = await polar<Product>("/products/", {
          name: interval === "lifetime" ? `${plan.name} (lifetime)` : plan.name,
          description: plan.description,
          recurring_interval:
            interval === "lifetime"
              ? null
              : interval === "monthly"
                ? "month"
                : "year",
          prices: [
            {
              amount_type: "fixed",
              price_amount: cents,
              price_currency: config.billing.currency.toLowerCase(),
            },
          ],
          metadata: { grmlin_key: tag(plan, interval) },
        })
    }
    lines.push(
      result(
        line,
        status,
        product?.id,
        product?.prices[0]?.price_amount,
        cents,
        d
      )
    )
  }
  return lines
}

// ── Paddle: one product per plan, one price per interval ─────

async function syncPaddle(config: GrmlinConfig, d: SyncDeps) {
  const key = d.env.PADDLE_API_KEY
  if (!key) throw new SyncError("PADDLE_API_KEY is not set (.env.local).")
  const base =
    d.env.PADDLE_ENVIRONMENT === "production"
      ? "https://api.paddle.com"
      : "https://sandbox-api.paddle.com"
  const paddle = <T>(path: string, body?: unknown) =>
    call<{ data: T }>(
      d.fetch,
      `${base}${path}`,
      {
        method: body ? "POST" : "GET",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Paddle-Version": "1",
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      },
      "Paddle"
    ).then((r) => r.data)
  type Price = {
    id: string
    product_id: string
    status: string
    unit_price: { amount: string }
    custom_data?: Record<string, unknown> | null
  }
  type Product = { id: string; custom_data?: Record<string, unknown> | null }
  const prices = await paddle<Price[]>("/prices?status=active&per_page=200")
  const products = await paddle<Product[]>(
    "/products?status=active&per_page=200"
  )
  const productOf = new Map<string, string>()
  for (const p of products)
    if (typeof p.custom_data?.grmlin_plan === "string")
      productOf.set(p.custom_data.grmlin_plan, p.id)
  const lines: SyncLine[] = []
  for (const { plan, interval, key: envKey } of productKeys(
    config.billing.plans,
    "paddle"
  )) {
    const cents = planCents(plan, interval)!
    const line = { key: envKey, label: label(plan, interval) }
    let price = prices.find((p) => p.id === d.env[envKey])
    let status: SyncLine["status"] = "kept"
    if (!price) {
      status = "reused"
      price = prices.find(
        (p) => p.custom_data?.grmlin_key === tag(plan, interval)
      )
    }
    if (!price) {
      status = d.dryRun ? "would create" : "created"
      if (!d.dryRun) {
        let product = productOf.get(plan.id)
        if (!product) {
          product = (
            await paddle<Product>("/products", {
              name: plan.name,
              description: plan.description,
              tax_category: "standard",
              custom_data: { grmlin_plan: plan.id },
            })
          ).id
          productOf.set(plan.id, product)
        }
        price = await paddle<Price>("/prices", {
          product_id: product,
          description: label(plan, interval),
          name:
            interval === "lifetime"
              ? "Lifetime"
              : interval === "monthly"
                ? "Monthly"
                : "Yearly",
          unit_price: {
            amount: String(cents),
            currency_code: config.billing.currency.toUpperCase(),
          },
          ...(interval === "lifetime"
            ? {}
            : {
                billing_cycle: {
                  interval: interval === "monthly" ? "month" : "year",
                  frequency: 1,
                },
              }),
          custom_data: { grmlin_key: tag(plan, interval) },
        })
      }
    }
    lines.push(
      result(
        line,
        status,
        price?.id,
        price ? Number(price.unit_price.amount) : undefined,
        cents,
        d
      )
    )
  }
  return lines
}

/** Save the id and say what happened; flag a price that differs from the config. */
function result(
  line: { key: string; label: string },
  status: SyncLine["status"],
  id: string | undefined,
  atProvider: number | null | undefined,
  cents: number,
  d: SyncDeps
): SyncLine {
  if (id && !d.dryRun && d.env[line.key] !== id) d.write(line.key, id)
  if (id && typeof atProvider === "number" && atProvider !== cents)
    return {
      ...line,
      id,
      status: "differs",
      note: `costs ${atProvider} cents there, ${cents} in grmlin.config.ts. Prices can't be edited: archive it at the provider, remove ${line.key} from .env.local, and run sync again.`,
    }
  return { ...line, status, id }
}

/** Run the sync for the configured provider. Throws a plain-words Error. */
export async function syncBilling(
  config: GrmlinConfig,
  deps: SyncDeps
): Promise<{ provider: string; lines: SyncLine[] }> {
  const p = config.billing.provider
  if (!p)
    throw new SyncError(
      "Billing is off: set grmlin.config.ts → billing.provider to polar, stripe or paddle."
    )
  const run = { polar: syncPolar, stripe: syncStripe, paddle: syncPaddle }[p]
  return { provider: PROVIDER_LABEL[p], lines: await run(config, deps) }
}

/** What to set up by hand at the provider, after the sync. */
export function nextSteps(config: GrmlinConfig, appUrl: string): string[] {
  const p = config.billing.provider
  const hook = `${appUrl.replace(/\/$/, "")}/api/webhooks/${p}`
  if (p === "stripe")
    return [
      `Webhook: ${hook}, events customer.subscription.*, checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded. Put its signing secret in STRIPE_WEBHOOK_SECRET.`,
      "Customer portal: turn it on in Stripe → Settings → Billing → Customer portal.",
    ]
  if (p === "polar")
    return [
      `Webhook: ${hook}, events subscription.*, order.paid, order.refunded. Put its secret in POLAR_WEBHOOK_SECRET.`,
    ]
  if (p === "paddle")
    return [
      `Notification destination: ${hook}, events subscription.*, transaction.completed, adjustment.created, adjustment.updated. Put its secret key in PADDLE_WEBHOOK_SECRET.`,
      `Default payment link: ${appUrl.replace(/\/$/, "")}/billing/pay (Paddle → Checkout → Checkout settings), and approve the domain.`,
      "Client-side token: Paddle → Developer tools → Authentication → PUBLIC_PADDLE_CLIENT_TOKEN.",
    ]
  return []
}
