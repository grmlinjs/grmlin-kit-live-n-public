import { FAQ } from "~/features/website/components/faq/website-faq-list-section"
import { Features } from "~/features/website/components/home/website-home-features-section"
import { Hero } from "~/features/website/components/home/website-home-hero-section"
import { Inside } from "~/features/website/components/home/website-home-inside-section"
import { Problem } from "~/features/website/components/home/website-home-problem-section"
import { QuickStart } from "~/features/website/components/home/website-home-start-section"
import { Steps } from "~/features/website/components/home/website-home-steps-section"
import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { Pricing } from "~/features/website/components/pricing/website-pricing-plans-section"
import { Testimonials } from "~/features/website/components/parts/website-parts-testimonials-section"
import { listEntries } from "~/features/content/content-entries"
import { publicConfig } from "~/config/public"
import { siteConfig } from "~/config/site"
import { jsonLd, organization, seo } from "~/lib/seo"

export const meta = () => [...seo({ path: "/" }), jsonLd(organization())]

// The pill above the title: the newest changelog entry (built in at build time).
const latest = publicConfig.modules.changelog
  ? listEntries("changelog")[0]
  : undefined
const news = latest
  ? { title: latest.frontmatter.title, href: latest.url }
  : undefined

export default function Home() {
  return (
    <>
      <Hero news={news} />
      <Features />
      <Problem />
      <Steps />
      <Inside />
      <Testimonials />
      <QuickStart />
      <Band id="pricing">
        <Pricing
          className="py-0 lg:py-0"
          freeOnly={siteConfig.freePricingOnly}
          description={
            siteConfig.freePricingOnly
              ? "Free and open source. Download it and build."
              : undefined
          }
        />
      </Band>
      <Band>
        <FAQ className="py-0 lg:py-0" />
      </Band>
    </>
  )
}
