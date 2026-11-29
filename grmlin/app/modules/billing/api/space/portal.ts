// POST /api/spaces/<slug>/billing/portal → { url } to manage payment method, invoices, cancel.
import { currentPlan, provider } from "~grmcore/server/billing/service.server"
import {
  BillingNotConfiguredError,
  type BillingProviderName,
} from "~grmcore/server/billing/types"
import { env } from "~grmcore/server/env.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"
import { spacePath } from "~grmcore/modules/areas"
import { json } from "~grmcore/server/api/respond.server"
import { PROVIDER_LABEL } from "~grmcore/billing"

/** POST /api/spaces/<slug>/billing/portal → { url } to manage payment method, invoices, cancel. */
export const POST = spaceHandler(
  { can: "billing:manage" },
  async ({ space }) => {
    const { subscription } = await currentPlan(space.id)
    const p = provider(
      subscription?.provider as BillingProviderName | undefined
    )
    if (!p) return json({ error: "Billing is off" }, 400)
    // Demo data, or a plan set by hand: nobody at the provider to manage.
    if (subscription && !subscription.customerId)
      return json(
        {
          error: `This plan wasn't bought through ${PROVIDER_LABEL[p.name]} (demo data or set by hand), so there's no billing portal for it.`,
          code: "NO_CUSTOMER",
        },
        409
      )
    try {
      const url = await p.portal({
        organizationId: space.id,
        customerId: subscription?.customerId ?? null,
        returnUrl: `${env().APP_URL}${spacePath(space.slug, "billing")}`,
      })
      return json({ url })
    } catch (error) {
      if (error instanceof BillingNotConfiguredError)
        return json({ error: error.message }, 400)
      console.error("[billing] portal failed", error)
      return json({ error: "Could not open the billing portal" }, 502)
    }
  }
)
