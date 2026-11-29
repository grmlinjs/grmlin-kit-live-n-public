// /api/webhooks/* (providers tell us about subscriptions). Core, not the
// billing module: plans and subscriptions are what every module gates on
// (requirePlan, <PlanGate>). The billing module is the page and the
// /api/spaces/<slug>/billing endpoints where a space picks and pays.
import {
  applyRefund,
  applyUpdate,
  claimEvent,
  provider,
  releaseEvent,
} from "~grmcore/server/billing/service.server"
import {
  BillingNotConfiguredError,
  UnknownProductError,
  WebhookSignatureError,
  type BillingProviderName,
} from "~grmcore/server/billing/types"
import { BILLING_PROVIDERS } from "~grmcore/billing"
import { json } from "~grmcore/server/api/respond.server"
import { reportError } from "~grmcore/server/monitoring/report.server"

/** POST /api/webhooks/polar | /api/webhooks/stripe | /api/webhooks/paddle */
export async function billingWebhook(request: Request) {
  const name = new URL(request.url).pathname
    .split("/")
    .pop() as BillingProviderName
  const p = BILLING_PROVIDERS.includes(name) ? provider(name) : null
  if (!p) return json({ error: "Unknown provider" }, 404)
  try {
    const { eventId, type, update, refund } = await p.parseWebhook(request)
    if (!(await claimEvent(eventId, p.name, type)))
      return json({ received: true, duplicate: true })
    try {
      if (update) await applyUpdate(update)
      if (refund) await applyRefund(refund)
    } catch (error) {
      // Un-claim, or the provider's retry would be skipped as a duplicate
      // and the subscription would never be updated.
      await releaseEvent(eventId, p.name).catch(() => {})
      throw error
    }
    return json({ received: true, applied: Boolean(update || refund) })
  } catch (error) {
    if (error instanceof WebhookSignatureError)
      return json({ error: "Invalid signature" }, 403)
    if (error instanceof BillingNotConfiguredError)
      return json({ error: error.message }, 400)
    // 500 → the provider retries later (Stripe for 3 days, Polar a few
    // times), so a fixed product id or database still catches up.
    console.error(`[billing] ${name} webhook failed`, error)
    await reportError(error, {
      request,
      tags: { area: "billing-webhook", provider: name },
    })
    return json(
      {
        error:
          error instanceof UnknownProductError
            ? "Unknown product"
            : "Webhook processing failed",
      },
      500
    )
  }
}
