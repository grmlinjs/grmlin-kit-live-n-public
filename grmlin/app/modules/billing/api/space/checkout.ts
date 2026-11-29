// POST /api/spaces/<slug>/billing/checkout { plan, interval } → { url }
// For a space with no live subscription. One that has one (paying, or
// overdue) changes or fixes it in the provider's portal (…/billing/portal):
// a second checkout would start a second subscription and bill both.
import { z } from "zod"

import { mayStartCheckout } from "~/features/billing/billing-plans"
import { spacePath } from "~grmcore/modules/areas"
import { badRequest, json } from "~grmcore/server/api/respond.server"
import { findPlan, productIdFor } from "~grmcore/server/billing/plans.server"
import { currentPlan, provider } from "~grmcore/server/billing/service.server"
import { BillingNotConfiguredError } from "~grmcore/server/billing/types"
import { env } from "~grmcore/server/env.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"

const checkoutSchema = z.object({
  plan: z.string(),
  interval: z.enum(["monthly", "yearly", "lifetime"]),
})

/** POST /api/spaces/<slug>/billing/checkout { plan, interval } → { url } */
export const POST = spaceHandler(
  { can: "billing:manage", body: checkoutSchema },
  async ({ body: input, space, session }) => {
    const plan = findPlan(input.plan)
    if (!plan?.price) return badRequest("That plan can't be bought")
    if (input.interval === "lifetime" && !plan.price.lifetimeCents)
      return badRequest(`${plan.name} isn't sold as a lifetime plan`)
    const p = provider()
    if (!p)
      return json(
        { error: "Billing is off (grmlin.config.ts → billing.provider)" },
        400
      )
    const { planId, subscription } = await currentPlan(space.id)
    if (!mayStartCheckout(subscription, input.interval))
      return json(
        {
          error: ["past_due", "unpaid"].includes(subscription!.status)
            ? "This space's payment is overdue: update the card in the billing portal."
            : subscription!.interval === "lifetime"
              ? "This space has a lifetime plan already."
              : input.interval === "lifetime"
                ? "Cancel the subscription in the billing portal first (it runs to the end of what's paid), then buy lifetime."
                : "This space already has a subscription: change it in the billing portal.",
          code: "USE_PORTAL",
        },
        409
      )
    const productId = productIdFor(p.name, plan.id, input.interval)
    if (!productId)
      return badRequest(
        `Missing product id for ${plan.name} (${input.interval}). Add it in Studio → Credentials.`
      )
    const billingPage = `${env().APP_URL}${spacePath(space.slug, "billing")}`
    try {
      const url = await p.checkout({
        organizationId: space.id,
        organizationName: space.name,
        email: session.user.email,
        productId,
        oneTime: input.interval === "lifetime",
        // `from`: the page waits until the plan is no longer this one.
        successUrl: `${billingPage}?checkout=success&from=${encodeURIComponent(`${planId}:${subscription?.interval ?? ""}`)}`,
        cancelUrl: billingPage,
        customerId:
          subscription?.provider === p.name ? subscription.customerId : null,
      })
      return json({ url })
    } catch (error) {
      if (error instanceof BillingNotConfiguredError)
        return json({ error: error.message }, 400)
      console.error("[billing] checkout failed", error)
      return json({ error: "Could not start checkout" }, 502)
    }
  }
)
