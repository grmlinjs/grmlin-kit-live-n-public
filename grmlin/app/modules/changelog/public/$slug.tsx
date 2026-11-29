// /changelog/<slug>: one entry on its own page (to link to from anywhere).
import { ArrowLeftIcon } from "lucide-react"
import { data } from "react-router"

import { getEntry, loadMdx } from "~/features/content/content-entries"
import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { article, jsonLd, seo } from "~/lib/seo"

import { ChangelogEntryItem } from "../components/changelog-entry-item"
import { toMeta } from "../changelog-entry-model"

import type { Route } from "./+types/$slug"

// Runs at build time only (every entry is prerendered).
export function loader({ params }: Route.LoaderArgs) {
  if (!getEntry("changelog", params.slug))
    throw data("Not Found", { status: 404 })
  return null
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const entry = getEntry("changelog", params.slug)
  if (entry) await loadMdx(entry.file)
  return null
}

export function meta({ params }: Route.MetaArgs) {
  const entry = getEntry("changelog", params.slug)
  if (!entry) return seo({ title: "Not found", noindex: true })
  const m = toMeta(entry)
  return [
    ...seo({
      title: m.title,
      description: m.description,
      path: m.url,
      type: "article",
    }),
    jsonLd(
      article({
        title: m.title,
        description: m.description,
        path: m.url,
        date: m.date,
      })
    ),
  ]
}

export default function ChangelogEntryPage({ params }: Route.ComponentProps) {
  const entry = toMeta(getEntry("changelog", params.slug)!)
  return (
    <Band>
      <section className="container max-w-4xl">
        <Link
          href="/changelog"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          All changes
        </Link>
        <div className="mt-10">
          <ChangelogEntryItem entry={entry} linkTitle={false} as="h1" />
        </div>
      </section>
    </Band>
  )
}
