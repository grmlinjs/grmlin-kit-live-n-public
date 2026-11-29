import { ArrowLeft } from "lucide-react"

import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { PageTitle } from "~/features/website/components/parts/website-parts-title-header"
import { Button } from "~ui/primitives/button"
import { seo } from "~/lib/seo"

export const meta = () => seo({ title: "Page not found", noindex: true })

export default function NotFound() {
  return (
    <PageTitle
      kicker="Error 404"
      title="Page not found"
      className="flex min-h-[60vh] flex-col justify-center"
    >
      <p>
        Sorry, we couldn't find the page you're looking for. It may have moved,
        or the link may be wrong.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button render={<Link href="/" />} nativeButton={false} size="lg">
          <ArrowLeft /> Back to home
        </Button>
        <Button
          render={<Link href="/contact" />}
          nativeButton={false}
          variant="outline"
          size="lg"
        >
          Contact us
        </Button>
      </div>
    </PageTitle>
  )
}
