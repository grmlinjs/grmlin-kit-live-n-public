import { Suspense } from "react"
import { data, useLocation } from "react-router"

import { MdxContent } from "~/features/content/components/content-mdx-layout"
import { getEntry, loadMdx } from "~/features/content/content-entries"
import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { seo } from "~/lib/seo"

import type { Route } from "./+types/website-legal-page"

// One route per file in content/legal (registered in app/routes.ts), so the
// slug is the path: /privacy → content/legal/privacy.mdx.
// (Prerender also requests "/privacy.data" for client navigations.)
const slugFrom = (pathname: string) =>
  pathname.replace(/\.data$/, "").replace(/^\/|\/$/g, "")

// Runs at build time (prerender). Having a server loader also makes React
// Router render the page into the static HTML instead of a client fallback.
export function loader({ request }: Route.LoaderArgs) {
  if (!getEntry("legal", slugFrom(new URL(request.url).pathname))) {
    throw data("Not Found", { status: 404 })
  }
  return null
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const entry = getEntry("legal", slugFrom(new URL(request.url).pathname))
  if (entry) await loadMdx(entry.file)
  return null
}

export function meta({ location }: Route.MetaArgs) {
  const entry = getEntry("legal", slugFrom(location.pathname))
  if (!entry) return seo({ title: "Not found", noindex: true })
  return seo({
    title: entry.frontmatter.title,
    description: entry.frontmatter.description as string | undefined,
    path: entry.url,
  })
}

export default function LegalPage() {
  const entry = getEntry("legal", slugFrom(useLocation().pathname))!
  return (
    <Band paper>
      <article className="web-card mx-auto prose max-w-3xl p-7 prose-neutral md:p-12 dark:prose-invert prose-headings:tracking-tight">
        <Suspense fallback={null}>
          <MdxContent file={entry.file} />
        </Suspense>
      </article>
    </Band>
  )
}
