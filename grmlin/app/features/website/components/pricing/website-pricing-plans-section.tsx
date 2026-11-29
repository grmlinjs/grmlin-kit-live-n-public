import { Check } from "lucide-react"
import { startLink } from "~/config/public"
import { useState, type ReactNode } from "react"

import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import { Card, CardContent } from "~ui/primitives/card"
import { Switch } from "~ui/primitives/switch"
import { Tabs, TabsList, TabsTrigger } from "~ui/primitives/tabs"
import { publicConfig } from "~/config/public"
import { cn } from "~ui/lib/utils"
import type { BillingInterval, BillingPlan } from "~grmcore/config"
import { formatCents } from "~ui/lib/money"

/** A plan price (integer cents) in the billing currency. */
export function formatPrice(
  cents: number,
  currency = publicConfig.billing.currency
) {
  return formatCents(cents, currency)
}

/**
 * Plans from grmlin.config.ts → billing.plans. The website uses the default
 * "Get started" buttons; /app/billing passes `renderAction` for real checkout.
 */
export const Pricing = ({
  className,
  title = "Pricing",
  description = "Start free. Upgrade when your product grows.",
  currentPlan,
  currentIsLifetime = false,
  freeOnly = false,
  renderAction,
}: {
  className?: string
  title?: string
  description?: string
  /** Marks a plan as "Current plan". */
  currentPlan?: string
  /** The current plan was bought for life (else the Lifetime tab doesn't mark it). */
  currentIsLifetime?: boolean
  /** Show only the free plans, on every tab (the website, with siteConfig.freePricingOnly). */
  freeOnly?: boolean
  renderAction?: (plan: BillingPlan, interval: BillingInterval) => ReactNode
}) => {
  const [interval, setInterval] = useState<BillingInterval>("yearly")
  const isAnnual = interval === "yearly"
  // A plan with lifetimeCents is also sold as one payment (a launch deal):
  // then a third choice appears, showing only the plans sold that way.
  const sellsLifetime = publicConfig.billing.plans.some(
    (p) => p.price?.lifetimeCents
  )
  const plans = freeOnly
    ? publicConfig.billing.plans.filter((p) => !p.price)
    : interval === "lifetime"
      ? publicConfig.billing.plans.filter((p) => p.price?.lifetimeCents)
      : publicConfig.billing.plans

  return (
    <section className={cn("py-28 lg:py-32", className)}>
      <div className="container max-w-5xl">
        {title && (
          <div className="space-y-4 text-center">
            <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
              {title}
            </h2>
            {description && (
              <p className="mx-auto max-w-xl leading-snug text-balance text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        )}

        {sellsLifetime ? (
          <div className="mt-6 flex justify-center">
            <Tabs
              value={interval}
              onValueChange={(v) => setInterval(v as BillingInterval)}
            >
              <TabsList>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="yearly">Yearly</TabsTrigger>
                <TabsTrigger value="lifetime">Lifetime</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        ) : (
          <div className="mt-6 flex items-center justify-center gap-2">
            <Switch
              checked={isAnnual}
              onCheckedChange={(on) => setInterval(on ? "yearly" : "monthly")}
              aria-label="Toggle annual billing"
            />
            <span className="text-sm font-medium">Billed annually</span>
          </div>
        )}

        <div
          className={cn(
            "mt-8 grid items-start gap-5 text-start md:mt-12",
            plans.length >= 3 && "md:grid-cols-3",
            plans.length === 2 && "md:grid-cols-2",
            plans.length === 1 && "mx-auto max-w-sm"
          )}
        >
          {plans.map((plan) => {
            const price = !plan.price
              ? 0
              : interval === "lifetime"
                ? (plan.price.lifetimeCents ?? 0)
                : isAnnual
                  ? plan.price.yearlyCents
                  : plan.price.monthlyCents
            const current =
              currentPlan === plan.id &&
              (interval !== "lifetime" || currentIsLifetime)
            return (
              <Card
                key={plan.id}
                // The website shows the highlighted plan as a dark card (app/website.css).
                data-highlight={plan.highlight ? "" : undefined}
                className={cn(
                  plan.highlight && "origin-top outline-4 outline-primary"
                )}
              >
                <CardContent className="flex flex-col gap-7 px-6 py-5">
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-2 font-semibold text-foreground">
                      {plan.name}
                      {current && (
                        <Badge variant="secondary">Current plan</Badge>
                      )}
                    </h3>
                    <div className="web-price text-lg font-medium text-muted-foreground">
                      {plan.price ? (
                        <>
                          {formatPrice(price)}{" "}
                          <span className="text-muted-foreground">
                            {interval === "lifetime"
                              ? "once, yours for good"
                              : `per ${isAnnual ? "year" : "month"}`}
                          </span>
                        </>
                      ) : (
                        "Free"
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {plan.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {plan.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-1.5 text-muted-foreground"
                      >
                        <Check className="size-5 shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {renderAction ? (
                    renderAction(plan, interval)
                  ) : (
                    <Button
                      className="w-fit"
                      variant={plan.highlight ? "default" : "outline"}
                      render={<Link href={startLink().href} />}
                      nativeButton={false}
                    >
                      Get started
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
