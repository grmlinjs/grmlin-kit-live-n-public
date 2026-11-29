import { Band } from "~/features/website/components/parts/website-parts-band-section"
import {
  FAQ,
  faqCategories,
} from "~/features/website/components/faq/website-faq-list-section"
import { Testimonials } from "~/features/website/components/parts/website-parts-testimonials-section"
import { faqPage, jsonLd, seo } from "~/lib/seo"

// FAQ structured data → eligible for FAQ rich results in search.
export const meta = () => [
  ...seo({
    title: "FAQ",
    description: "Answers to common questions.",
    path: "/faq",
  }),
  jsonLd(faqPage(faqCategories.flatMap((c) => c.questions))),
]

export default function FaqPage() {
  return (
    <>
      <Band innerClassName="lg:py-24">
        <FAQ className="py-0 lg:py-0" headerTag="h1" />
      </Band>
      <Testimonials />
    </>
  )
}
