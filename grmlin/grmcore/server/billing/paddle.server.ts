// Paddle adapter (Paddle Billing). Paddle is the merchant of record: it sells
// to your customer and collects and pays sales tax/VAT, so you don't.
//
// Checkout is Paddle's overlay, opened by Paddle.js on one page of your app,
// /billing/pay (app/modules/billing/public/pay.tsx). The server makes the
// transaction (with the space id in custom_data), Paddle answers with that
// page's address plus ?_ptxn=<transaction id>, and the page opens the overlay.
// In Paddle → Checkout → Checkout settings, set the "default payment link" to
// <APP_URL>/billing/pay, and approve your domain.
//
// Plain fetch and Web Crypto, no SDK: the same code runs on Node, Netlify
// Functions and Cloudflare Workers.
import { env } from "~grmcore/server/env.server"

import { signSpace, spaceSigOk } from "./billing-space-sig.server"
import { planForProduct } from "./plans.server"
import {
  BillingNotConfiguredError,
  UnknownProductError,
  WebhookSignatureError,
  type BillingProvider,
  type SubscriptionUpdate,
  type VerifiedWebhook,
} from "./types"

const BASE = {
  sandbox: "https://sandbox-api.paddle.com",
  production: "https://api.paddle.com",
}

/** Where the overlay opens (the default payment link in Paddle's settings). */
export const PADDLE_PAY_PATH = "/billing/pay"

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { PADDLE_API_KEY, PADDLE_ENVIRONMENT } = env()
  if (!PADDLE_API_KEY)
    throw new BillingNotConfiguredError("PADDLE_API_KEY is not set")
  const res = await fetch(`${BASE[PADDLE_ENVIRONMENT]}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${PADDLE_API_KEY}`,
      "Content-Type": "application/json",
      "Paddle-Version": "1",
      ...init.headers,
    },
  })
  const body = (await res.json().catch(() => ({}))) as {
    data?: T
    error?: { code?: string; detail?: string }
  }
  if (!res.ok || !body.data)
    throw new Error(
      `Paddle ${path} answered ${res.status}: ${body.error?.code ?? ""} ${body.error?.detail ?? ""}`.trim()
    )
  return body.data
}

/** How long a signed webhook stays valid (replays after that are refused). */
const SIGNATURE_TOLERANCE_SECONDS = 5 * 60

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("")

/** Same length and same characters, without stopping at the first difference. */
function sameText(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/**
 * Paddle-Signature: "ts=1700000000;h1=<hex>" (several h1 while a secret is
 * being rotated). h1 is HMAC-SHA256 of "<ts>:<raw body>" with the secret.
 */
export async function verifyPaddleSignature(
  header: string,
  body: string,
  secret: string,
  now = Date.now()
) {
  const parts = header.split(";").map((p) => p.split("=") as [string, string])
  const ts = parts.find(([k]) => k === "ts")?.[1]
  const signatures = parts.filter(([k]) => k === "h1").map(([, v]) => v)
  if (!ts || !signatures.length) return false
  if (Math.abs(now / 1000 - Number(ts)) > SIGNATURE_TOLERANCE_SECONDS)
    return false
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const expected = hex(
    await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${ts}:${body}`)
    )
  )
  return signatures.some((s) => sameText(s, expected))
}

const SUBSCRIPTION_EVENTS = new Set([
  "subscription.created",
  "subscription.activated",
  "subscription.updated",
  "subscription.trialing",
  "subscription.past_due",
  "subscription.paused",
  "subscription.resumed",
  "subscription.canceled",
])

type PaddleItem = { price?: { id?: string } }

type PaddleSubscription = {
  id: string
  status: string
  customer_id: string
  custom_data?: Record<string, unknown> | null
  items: PaddleItem[]
  current_billing_period?: { ends_at?: string } | null
  scheduled_change?: { action?: string } | null
}

type PaddleTransaction = {
  id: string
  status: string
  customer_id: string | null
  subscription_id: string | null
  custom_data?: Record<string, unknown> | null
  items: PaddleItem[]
}

type PaddleAdjustment = {
  action: string
  status: string
  type?: string
  transaction_id: string
}

type PaddleEvent = {
  event_id: string
  event_type: string
  occurred_at: string
  data: unknown
}

function subscriptionUpdate(e: PaddleEvent): SubscriptionUpdate | null {
  const sub = e.data as PaddleSubscription
  const organizationId = String(sub.custom_data?.organizationId ?? "")
  const priceId = sub.items[0]?.price?.id
  // Not one of ours (made outside the app checkout): nothing to update.
  if (!organizationId || !priceId) return null
  const matched = planForProduct("paddle", priceId)
  if (!matched) throw new UnknownProductError("paddle", priceId)
  return {
    organizationId,
    provider: "paddle",
    customerId: sub.customer_id,
    subscriptionId: sub.id,
    plan: matched.plan,
    interval: matched.interval,
    status: sub.status,
    currentPeriodEnd: sub.current_billing_period?.ends_at
      ? new Date(sub.current_billing_period.ends_at)
      : null,
    cancelAtPeriodEnd: sub.scheduled_change?.action === "cancel",
    eventAt: new Date(e.occurred_at),
  }
}

/** A completed one-time transaction for a lifetime price grants the plan for good. */
function lifetimeUpdate(e: PaddleEvent): SubscriptionUpdate | null {
  const t = e.data as PaddleTransaction
  // Subscription payments are covered by the subscription events.
  if (t.subscription_id || t.status !== "completed") return null
  const organizationId = String(t.custom_data?.organizationId ?? "")
  const priceId = t.items[0]?.price?.id
  if (!organizationId || !priceId) return null
  const matched = planForProduct("paddle", priceId)
  if (!matched) throw new UnknownProductError("paddle", priceId)
  if (matched.interval !== "lifetime") return null
  return {
    organizationId,
    provider: "paddle",
    customerId: t.customer_id,
    subscriptionId: t.id,
    plan: matched.plan,
    interval: "lifetime",
    status: "active",
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    eventAt: new Date(e.occurred_at),
  }
}

/** Parse a verified event into what the billing service applies. */
export function parsePaddleEvent(e: PaddleEvent): VerifiedWebhook {
  const base = { eventId: e.event_id, type: e.event_type }
  if (SUBSCRIPTION_EVENTS.has(e.event_type))
    return { ...base, update: subscriptionUpdate(e) }
  if (e.event_type === "transaction.completed")
    return { ...base, update: lifetimeUpdate(e) }
  if (
    e.event_type === "adjustment.created" ||
    e.event_type === "adjustment.updated"
  ) {
    const a = e.data as PaddleAdjustment
    // A refund ends a lifetime plan once Paddle approves it, and only in full.
    if (
      a.action === "refund" &&
      a.status === "approved" &&
      a.type !== "partial"
    )
      return {
        ...base,
        update: null,
        refund: {
          subscriptionId: a.transaction_id,
          eventAt: new Date(e.occurred_at),
        },
      }
  }
  return { ...base, update: null }
}

export const paddle: BillingProvider = {
  name: "paddle",

  async checkout({
    organizationId,
    productId,
    successUrl,
    cancelUrl,
    customerId,
  }) {
    const transaction = await api<{ checkout?: { url?: string | null } }>(
      "/transactions",
      {
        method: "POST",
        body: JSON.stringify({
          items: [{ price_id: productId, quantity: 1 }],
          // Signed: Paddle.js lets a buyer set custom_data in the browser.
          custom_data: {
            organizationId,
            organizationSig: await signSpace(organizationId),
          },
          ...(customerId ? { customer_id: customerId } : {}),
          checkout: {
            url: `${env().APP_URL.replace(/\/$/, "")}${PADDLE_PAY_PATH}`,
          },
        }),
      }
    )
    const url = transaction.checkout?.url
    if (!url)
      throw new Error(
        "Paddle gave no checkout URL: set the default payment link (Paddle → Checkout → Checkout settings)."
      )
    // The pay page reads these: where to go after paying, or on closing it.
    // Paths only: the page refuses anything that leaves this site.
    const path = (u: string) => {
      const x = new URL(u)
      return `${x.pathname}${x.search}`
    }
    const pay = new URL(url)
    pay.searchParams.set("next", path(successUrl))
    pay.searchParams.set("back", path(cancelUrl))
    return pay.toString()
  },

  async portal({ customerId }) {
    if (!customerId) throw new Error("This space has no Paddle customer yet")
    const session = await api<{ urls: { general: { overview: string } } }>(
      `/customers/${encodeURIComponent(customerId)}/portal-sessions`,
      { method: "POST", body: "{}" }
    )
    return session.urls.general.overview
  },

  async parseWebhook(request) {
    const secret = env().PADDLE_WEBHOOK_SECRET
    if (!secret)
      throw new BillingNotConfiguredError("PADDLE_WEBHOOK_SECRET is not set")
    const body = await request.text()
    const ok = await verifyPaddleSignature(
      request.headers.get("paddle-signature") ?? "",
      body,
      secret
    )
    if (!ok) throw new WebhookSignatureError("Bad Paddle-Signature")
    const event = JSON.parse(body) as PaddleEvent
    const parsed = parsePaddleEvent(event)
    // Only believe a space id the server signed at checkout (billing-space-sig).
    if (parsed.update) {
      const data = event.data as { custom_data?: Record<string, unknown> | null }
      const sig = data.custom_data?.organizationSig
      if (!(await spaceSigOk(parsed.update.organizationId, sig))) {
        console.warn(
          `[billing] paddle ${event.event_type} ${event.event_id}: unsigned or forged space id, ignored`
        )
        return { ...parsed, update: null }
      }
    }
    return parsed
  },
}
