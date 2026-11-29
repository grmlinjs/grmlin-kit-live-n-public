import Contact from "~/features/website/components/contact/website-contact-section"
import { PageTitle } from "~/features/website/components/parts/website-parts-title-header"
import { seo } from "~/lib/seo"

export const meta = () =>
  seo({
    title: "Contact",
    description: "Get in touch. We read every message.",
    path: "/contact",
  })

export default function ContactPage() {
  return (
    <>
      <PageTitle kicker="Contact" title="Talk to us">
        Questions, ideas or feedback? We read every message.
      </PageTitle>
      <Contact />
    </>
  )
}
