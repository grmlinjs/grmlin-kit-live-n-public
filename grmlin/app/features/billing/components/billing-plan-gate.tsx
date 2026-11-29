// ============================================================
// <PlanGate min="pro">: show a feature only on that plan (or higher)
// ============================================================
//   <PlanGate min="pro" feature="Custom domains">
//     <CustomDomainForm />
//   </PlanGate>
//
//   const { plan, atLeast } = usePlan()
//   if (atLeast("business")) …
//
// For /space/<slug> pages (reads the space from its layout). The UI only
// hides things: protect the matching /api handler with requirePlan() too
// (grmcore/server/billing/service.server.ts). With billing.provider false, nothing
// is locked.
// ============================================================
import { LockIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { Button } from "~ui/primitives/button"
import { publicConfig } from "~/config/public"
import { meetsPlan } from "~/features/billing/billing-plans"
import { useSpace } from "~/features/space/space-current"
import { modules } from "~/modules/registry.generated"
import { spacePath } from "~grmcore/modules/areas"

/** The billing page exists (app/modules/billing is on). */
const hasBillingPage = modules.some((m) => m.id === "billing")

const planName = (id: string) =>
  publicConfig.billing.plans.find((p) => p.id === id)?.name ?? id

/** The current space's plan, and a check for "this plan or higher". */
export function usePlan() {
  const { workspace, can } = useSpace()
  const { plan, slug } = workspace
  return {
    plan,
    slug,
    planName: planName(plan),
    /** Roles with billing:manage can change the plan. */
    canUpgrade: hasBillingPage && can("billing:manage"),
    atLeast: (min: string) =>
      !publicConfig.billing.provider ||
      meetsPlan(plan, min, publicConfig.billing.plans),
  }
}

export function PlanGate({
  min,
  feature,
  children,
  fallback,
}: {
  /** Lowest plan id that unlocks it (grmlin.config.ts → billing.plans). */
  min: string
  /** Shown in the upgrade card, e.g. "Custom domains". */
  feature?: string
  children: ReactNode
  /** Replace the default upgrade card (pass null to show nothing). */
  fallback?: ReactNode
}) {
  const { atLeast, canUpgrade, slug } = usePlan()
  if (atLeast(min)) return <>{children}</>
  if (fallback !== undefined) return <>{fallback}</>
  return (
    <UpgradeCard
      min={min}
      feature={feature}
      canUpgrade={canUpgrade}
      billingHref={spacePath(slug, "billing")}
    />
  )
}

export function UpgradeCard({
  min,
  feature,
  canUpgrade,
  billingHref,
}: {
  min: string
  feature?: string
  canUpgrade: boolean
  billingHref: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-lg bg-muted p-5 shadow-2xs">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <LockIcon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          {feature ? `${feature} is` : "This is"} on the {planName(min)} plan
        </p>
        <p className="text-xs text-muted-foreground">
          {canUpgrade
            ? "Upgrade the space to unlock it."
            : "Ask someone who manages billing to upgrade."}
        </p>
      </div>
      {canUpgrade && (
        <Button
          render={<Link to={billingHref} />}
          nativeButton={false}
          size="sm"
        >
          See plans
        </Button>
      )}
    </div>
  )
}
