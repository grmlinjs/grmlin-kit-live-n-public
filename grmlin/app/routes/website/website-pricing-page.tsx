import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { PageTitle } from "~/features/website/components/parts/website-parts-title-header"
import { Pricing } from "~/features/website/components/pricing/website-pricing-plans-section"
import { PricingTable } from "~/features/website/components/pricing/website-pricing-compare-table"
import { siteConfig } from "~/config/site"
import { seo } from "~/lib/seo"

export const meta = () =>
  seo({
    title: "Pricing",
    description: "Simple pricing that grows with you.",
    path: "/pricing",
  })

export default function PricingPage() {
  return (
    <>
      <PageTitle kicker="Pricing" title="Simple pricing">
        {siteConfig.freePricingOnly
          ? "Free and open source. Download it and build."
          : "Start free. Upgrade when your product grows."}
      </PageTitle>
      <Band paper>
        <Pricing
          title=""
          className="py-0 lg:py-0"
          freeOnly={siteConfig.freePricingOnly}
        />
      </Band>
      {/* Comparing plans only makes sense when there's more than one to sell. */}
      {!siteConfig.freePricingOnly && (
        <Band>
          <PricingTable />
        </Band>
      )}
    </>
  )
}
