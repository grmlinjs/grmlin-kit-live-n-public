import About from "~/features/website/components/about/website-about-story-section"
import { AboutHero } from "~/features/website/components/about/website-about-hero-section"
import { Investors } from "~/features/website/components/about/website-about-investors-section"
import { PageTitle } from "~/features/website/components/parts/website-parts-title-header"
import { seo } from "~/lib/seo"

export const meta = () =>
  seo({
    title: "About",
    description: "Who we are and why we build.",
    path: "/about",
  })

export default function AboutPage() {
  return (
    <>
      <PageTitle kicker="About us" title="Democratising quality software" />
      <AboutHero />
      <About />
      <Investors />
    </>
  )
}
