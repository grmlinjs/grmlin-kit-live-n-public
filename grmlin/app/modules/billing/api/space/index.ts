// GET /api/spaces/<slug>/billing → the space's plan and subscription.
import grmlinConfig from "~grmcore/current"
import { currentPlan } from "~grmcore/server/billing/service.server"
import { env } from "~grmcore/server/env.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"
import { json } from "~grmcore/server/api/respond.server"

/** GET /api/spaces/<slug>/billing → the space's plan and subscription. */
export const GET = spaceHandler({}, async ({ space, can }) => {
  const { planId, subscription } = await currentPlan(space.id)
  const name = grmlinConfig.billing.provider
  const e = env()
  const configured =
    (name === "polar" && Boolean(e.POLAR_ACCESS_TOKEN)) ||
    (name === "stripe" && Boolean(e.STRIPE_SECRET_KEY)) ||
    (name === "paddle" && Boolean(e.PADDLE_API_KEY))
  return json({
    plan: planId,
    canManage: can("billing:manage"),
    configured,
    provider: name,
    subscription: subscription && {
      status: subscription.status,
      plan: subscription.plan,
      interval: subscription.interval,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      hasCustomer: Boolean(subscription.customerId),
    },
  })
})
