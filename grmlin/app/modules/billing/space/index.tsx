import { CreditCardIcon, LoaderCircleIcon, ReceiptIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useRevalidator, useSearchParams } from "react-router"
import { toast } from "sonner"

import {
  formatPrice,
  Pricing,
} from "~/features/website/components/pricing/website-pricing-plans-section"
import { Alert, AlertDescription } from "~ui/primitives/alert"
import {
  Section,
  SectionContent,
  SectionRow,
} from "~ui/shared/shared-section-card"
import { SubscriptionStatus } from "~/features/billing/components/billing-subscription-badge"
import { Button } from "~ui/primitives/button"
import { Toaster } from "~ui/primitives/sonner"
import { publicConfig } from "~/config/public"
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { requireSpace } from "~/features/auth/auth-guards"
import { spaceApi } from "~grmcore/modules/areas"
import { api } from "~/lib/api"
import { mayStartCheckout } from "~/features/billing/billing-plans"
import type { BillingInterval } from "~grmcore/config"
import {
  planCents,
  PROVIDER_LABEL,
  type BillingProviderName,
} from "~grmcore/billing"

import type { Route } from "./+types/index"

type BillingStatus = {
  plan: string
  canManage: boolean
  configured: boolean
  provider: BillingProviderName | false
  subscription: {
    status: string
    plan: string
    interval: BillingInterval | null
    currentPeriodEnd: string | null
    cancelAtPeriodEnd: boolean
    hasCustomer: boolean
  } | null
}

export const meta = () => [
  { title: "Billing" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({
  request,
  params,
}: Route.ClientLoaderArgs) {
  const { workspace } = await requireSpace(request, params.slug)
  return {
    workspace,
    billing: await api<BillingStatus>(spaceApi(workspace.slug, "billing")),
  }
}

async function go(path: string, body?: unknown) {
  const { url } = await api<{ url: string }>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  })
  window.location.assign(url)
}

export default function BillingPage({ loaderData }: Route.ComponentProps) {
  const { billing, workspace } = loaderData
  const [params, setParams] = useSearchParams()
  const revalidator = useRevalidator()
  const [busy, setBusy] = useState<string | null>(null)
  const plan = publicConfig.billing.plans.find((p) => p.id === billing.plan)
  const sub = billing.subscription
  // No live subscription → checkout. One that's live (even overdue) is
  // changed in the provider's portal, never a second checkout.
  const checkout = mayStartCheckout(sub)
  const lifetime = sub?.interval === "lifetime" && sub.status === "active"
  const providerName = billing.provider
    ? PROVIDER_LABEL[billing.provider]
    : "your billing provider"
  const overdue = sub && ["past_due", "unpaid"].includes(sub.status)
  // Demo data or a plan set by hand: no provider customer, no portal.
  const handSet = Boolean(sub && !checkout && !sub.hasCustomer)
  const justPaid = params.get("checkout") === "success"
  // The plan (and how it's billed) before checkout: wait until it changes.
  // Buying Pro for life while on Pro monthly changes only the second half.
  const paidFrom = params.get("from") ?? `${publicConfig.billing.freePlan}:`
  const nowOn = `${billing.plan}:${sub?.interval ?? ""}`
  const [polls, setPolls] = useState(0)

  // After checkout the webhook can take a few seconds: poll until the plan
  // changes, for up to a minute.
  useEffect(() => {
    if (!justPaid) return
    if (nowOn !== paidFrom) {
      toast.success(`You're on ${plan?.name ?? billing.plan}. Thank you!`)
      setParams({}, { replace: true })
      return
    }
    if (polls >= 24) {
      toast.info("Payment received. Your plan updates in a minute or two.")
      setParams({}, { replace: true })
      return
    }
    const t = setTimeout(() => {
      setPolls((n) => n + 1)
      revalidator.revalidate()
    }, 2500)
    return () => clearTimeout(t)
  }, [
    justPaid,
    paidFrom,
    polls,
    nowOn,
    billing.plan,
    revalidator,
    setParams,
    plan?.name,
  ])

  const run = (key: string, fn: () => Promise<void>) => async () => {
    setBusy(key)
    try {
      await fn()
    } catch (e) {
      toast.error((e as Error).message)
      setBusy(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Billing"
        description={`Plan and payments for ${workspace.name}.`}
      />
      <PageBody>
        {!billing.configured && (
          <Alert>
            <CreditCardIcon />
            <AlertDescription>
              Billing isn't connected yet. Add your {providerName} keys and
              price ids
              {import.meta.env.DEV ? (
                <>
                  {" "}
                  in{" "}
                  <a
                    href="/studio/credentials"
                    className="underline underline-offset-4"
                  >
                    Studio → Credentials
                  </a>
                </>
              ) : (
                " in your environment"
              )}
              .
            </AlertDescription>
          </Alert>
        )}
        {overdue && (
          <Alert variant="destructive">
            <CreditCardIcon />
            <AlertDescription>
              The last payment didn't go through.{" "}
              {billing.canManage
                ? "Update the card under Manage billing to keep your plan."
                : "Ask someone who manages billing here to update the card."}
            </AlertDescription>
          </Alert>
        )}
        {justPaid && nowOn === paidFrom && (
          <Alert>
            <LoaderCircleIcon className="animate-spin" />
            <AlertDescription>
              Payment received. Activating your plan, this takes a few seconds…
            </AlertDescription>
          </Alert>
        )}

        <Section
          title="Current plan"
          actions={
            sub?.hasCustomer &&
            billing.canManage && (
              <Button
                variant="outline"
                size="sm"
                disabled={busy !== null}
                onClick={run("portal", () =>
                  go(spaceApi(workspace.slug, "billing/portal"))
                )}
              >
                {busy === "portal" ? (
                  <LoaderCircleIcon className="animate-spin" />
                ) : (
                  <ReceiptIcon />
                )}
                Manage billing & invoices
              </Button>
            )
          }
        >
          <SectionRow label="Plan">
            <span className="text-foreground">
              {plan?.name ?? billing.plan}
            </span>
            {sub && <SubscriptionStatus status={sub.status} />}
          </SectionRow>
          <SectionRow label={sub?.cancelAtPeriodEnd ? "Ends" : "Renews"}>
            {lifetime
              ? "Never: paid once, yours for good"
              : sub?.currentPeriodEnd
                ? `${new Date(sub.currentPeriodEnd).toLocaleDateString()}${sub.cancelAtPeriodEnd ? " (you keep access until then)" : ""}`
                : plan?.price
                  ? "—"
                  : "Free, no renewal"}
          </SectionRow>
          {sub?.interval && (
            <SectionRow label="Billed">
              {sub.interval === "lifetime" ? (
                "Once (lifetime)"
              ) : (
                <span className="capitalize">{sub.interval}</span>
              )}
            </SectionRow>
          )}
          {(handSet || !billing.canManage) && (
            <SectionContent className="text-sm text-muted-foreground">
              {handSet && (
                <p>
                  This plan wasn&apos;t bought through {providerName} (demo data
                  or set by hand), so it&apos;s changed in Studio, not here.
                </p>
              )}
              {!billing.canManage && (
                <p>
                  Your role here can&apos;t change the plan (it needs
                  billing:manage).
                </p>
              )}
            </SectionContent>
          )}
        </Section>

        <Section title="Plans">
          <SectionContent>
            <Pricing
              className="py-2 lg:py-2 [&_.container]:px-0"
              title=""
              currentPlan={billing.plan}
              currentIsLifetime={lifetime}
              renderAction={(p, interval) => {
                // Lifetime of the plan you're on monthly is still an upgrade.
                if (
                  p.id === billing.plan &&
                  (interval !== "lifetime" || lifetime)
                ) {
                  return (
                    <Button className="w-fit" variant="outline" disabled>
                      Current plan
                    </Button>
                  )
                }
                if (!p.price) {
                  // Downgrading to free = cancel in the provider's portal.
                  return sub?.hasCustomer && billing.canManage ? (
                    <Button
                      className="w-fit"
                      variant="outline"
                      disabled={busy !== null}
                      onClick={run("portal", () =>
                        go(spaceApi(workspace.slug, "billing/portal"))
                      )}
                    >
                      Downgrade
                    </Button>
                  ) : null
                }
                const key = `${p.id}:${interval}`
                return (
                  <Button
                    className="w-fit"
                    variant={p.highlight ? "default" : "outline"}
                    disabled={
                      !billing.canManage ||
                      !billing.configured ||
                      handSet ||
                      busy !== null
                    }
                    onClick={run(key, () =>
                      // Lifetime always asks the server, which explains when
                      // it can't be bought yet (cancel the subscription first).
                      checkout || interval === "lifetime"
                        ? go(spaceApi(workspace.slug, "billing/checkout"), {
                            plan: p.id,
                            interval,
                          })
                        : // Already paying: switch in the provider's portal, which
                          // changes this subscription instead of adding a second.
                          go(spaceApi(workspace.slug, "billing/portal"))
                    )}
                  >
                    {busy === key && (
                      <LoaderCircleIcon className="animate-spin" />
                    )}
                    {interval === "lifetime"
                      ? "Buy for life"
                      : checkout
                        ? "Upgrade"
                        : "Switch"}{" "}
                    · {formatPrice(planCents(p, interval) ?? 0)}
                  </Button>
                )
              }}
            />
          </SectionContent>
        </Section>
      </PageBody>
      <Toaster position="bottom-center" />
    </>
  )
}
