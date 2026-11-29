import { useState } from "react"

import { Check, ChevronsUpDown, X } from "lucide-react"

import { Button } from "~ui/primitives/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~ui/primitives/collapsible"
import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { publicConfig, startLink } from "~/config/public"

interface FeatureSection {
  category: string
  features: {
    name: string
    free: true | false | null | string
    startup: true | false | null | string
    enterprise: true | false | null | string
  }[]
}

// Column titles come from the first three plans in grmlin.config.ts → billing.plans;
// the comparison rows below are yours to edit.
const planName = (i: number, fallback: string) =>
  publicConfig.billing.plans[i]?.name ?? fallback

const pricingPlans = [
  {
    name: planName(0, "Free"),
    button: {
      text: "Get started",
      href: startLink().href,
      variant: "outline" as const,
    },
  },
  {
    name: planName(1, "Pro"),
    button: {
      text: "Get started",
      href: startLink().href,
      variant: "outline" as const,
    },
  },
  {
    name: planName(2, "Business"),
    button: {
      text: "Contact us",
      href: "/contact",
      variant: "outline" as const,
    },
  },
]

const comparisonFeatures: FeatureSection[] = [
  {
    category: "Usage",
    features: [
      {
        name: "Members",
        free: "Unlimited",
        startup: "Unlimited",
        enterprise: "Unlimited",
      },
      {
        name: "Transactions",
        free: "250",
        startup: "Unlimited",
        enterprise: "Unlimited",
      },
      {
        name: "Teams",
        free: "2",
        startup: "Unlimited",
        enterprise: "Unlimited",
      },
    ],
  },
  {
    category: "Features",
    features: [
      {
        name: "Reporting",
        free: true,
        startup: true,
        enterprise: true,
      },
      {
        name: "Analytics",
        free: true,
        startup: true,
        enterprise: true,
      },
      {
        name: "Import and export",
        free: true,
        startup: true,
        enterprise: true,
      },
      {
        name: "Integrations",
        free: true,
        startup: true,
        enterprise: true,
      },
      {
        name: "Grmlin AI",
        free: null,
        startup: true,
        enterprise: true,
      },
      {
        name: "Admin roles",
        free: null,
        startup: null,
        enterprise: true,
      },
      {
        name: "Audit log",
        free: null,
        startup: null,
        enterprise: true,
      },
    ],
  },
  {
    category: "Support",
    features: [
      {
        name: "Priority Support",
        free: true,
        startup: true,
        enterprise: true,
      },
      {
        name: "Account Manager",
        free: null,
        startup: null,
        enterprise: true,
      },
      {
        name: "Uptime SLA",
        free: null,
        startup: null,
        enterprise: true,
      },
    ],
  },
]

const renderFeatureValue = (value: true | false | null | string) => {
  if (value === true) {
    return <Check className="size-5" />
  }
  if (value === false) {
    return <X className="size-5" />
  }
  if (value === null) {
    return null
  }
  // String value
  return (
    <div className="flex items-center gap-2">
      <Check className="size-4" />
      <span className="text-muted-foreground">{value}</span>
    </div>
  )
}

export const PricingTable = () => {
  const [selectedPlan, setSelectedPlan] = useState(1) // Default to Startup plan

  return (
    <section>
      <h2 className="mb-12 text-[clamp(2rem,4vw,3rem)]">Compare plans</h2>
      <div>
        <PlanHeaders
          selectedPlan={selectedPlan}
          onPlanChange={setSelectedPlan}
        />
        <FeatureSections selectedPlan={selectedPlan} />
      </div>
    </section>
  )
}

const PlanHeaders = ({
  selectedPlan,
  onPlanChange,
}: {
  selectedPlan: number
  onPlanChange: (index: number) => void
}) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="">
      {/* Mobile View */}
      <div className="md:hidden">
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="">
          <div className="flex items-center justify-between border-b py-4">
            <CollapsibleTrigger className="flex items-center gap-2">
              <h3 className="text-2xl font-semibold">
                {pricingPlans[selectedPlan].name}
              </h3>
              <ChevronsUpDown
                className={`size-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </CollapsibleTrigger>
            <Button
              variant={pricingPlans[selectedPlan].button.variant}
              className="w-fit"
              render={<Link href={pricingPlans[selectedPlan].button.href} />}
              nativeButton={false}
            >
              {pricingPlans[selectedPlan].button.text}
            </Button>
          </div>
          <CollapsibleContent className="flex flex-col space-y-2 p-2">
            {pricingPlans.map(
              (plan, index) =>
                index !== selectedPlan && (
                  <Button
                    size="lg"
                    variant="secondary"
                    key={index}
                    onClick={() => {
                      onPlanChange(index)
                      setIsOpen(false)
                    }}
                  >
                    {plan.name}
                  </Button>
                )
            )}
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Desktop View */}
      <div className="grid grid-cols-4 gap-4 max-md:hidden">
        <div className="col-span-1 max-md:hidden"></div>

        {pricingPlans.map((plan, index) => (
          <div key={index} className="">
            <h3 className="mb-3 text-2xl font-semibold">{plan.name}</h3>
            <Button
              variant={plan.button.variant}
              render={<Link href={plan.button.href} />}
              nativeButton={false}
            >
              {plan.button.text}
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

const FeatureSections = ({ selectedPlan }: { selectedPlan: number }) => (
  <>
    {comparisonFeatures.map((section, sectionIndex) => (
      <div key={sectionIndex} className="">
        <div className="border-b border-foreground py-4">
          <h3 className="text-lg font-semibold">{section.category}</h3>
        </div>
        {section.features.map((feature, featureIndex) => (
          <div
            key={featureIndex}
            className="grid grid-cols-2 font-medium text-foreground max-md:border-b md:grid-cols-4"
          >
            <span className="inline-flex items-center py-4">
              {feature.name}
            </span>
            {/* Mobile View - Only Selected Plan */}
            <div className="md:hidden">
              <div className="flex items-center gap-1 py-4 md:border-b">
                {renderFeatureValue(
                  [feature.free, feature.startup, feature.enterprise][
                    selectedPlan
                  ]
                )}
              </div>
            </div>
            {/* Desktop View - All Plans */}
            <div className="hidden md:col-span-3 md:grid md:grid-cols-3 md:gap-4">
              {[feature.free, feature.startup, feature.enterprise].map(
                (value, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-1 border-b py-4"
                  >
                    {renderFeatureValue(value)}
                  </div>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    ))}
  </>
)
