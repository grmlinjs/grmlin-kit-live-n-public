import { Suspense } from "react"
import { data } from "react-router"

import { MdxContent } from "~/features/content/components/content-mdx-layout"
import { getEntry, loadMdx } from "~/features/content/content-entries"
import { BlogLayout } from "../components/blog-post-layout"
import { article, breadcrumbs, jsonLd, seo } from "~/lib/seo"

import type { Route } from "./+types/$slug"

// Runs at build time only (every post is prerendered).
export function loader({ params }: Route.LoaderArgs) {
  if (!getEntry("blog", params.slug)) throw data("Not Found", { status: 404 })
  return null
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const entry = getEntry("blog", params.slug)
  if (entry) await loadMdx(entry.file)
  return null
}

export function meta({ params }: Route.MetaArgs) {
  const entry = getEntry("blog", params.slug)
  if (!entry) return seo({ title: "Not found", noindex: true })
  const fm = entry.frontmatter
  const description = String(fm.description ?? "")
  const image = fm.image ? String(fm.image) : undefined
  return [
    ...seo({
      title: fm.title,
      description,
      path: entry.url,
      image,
      type: "article",
    }),
    jsonLd(
      article({
        title: fm.title,
        description,
        path: entry.url,
        date: String(fm.date),
        image,
      })
    ),
    // Blog › post in search results.
    jsonLd(
      breadcrumbs([
        { name: "Blog", path: "/blog" },
        { name: fm.title, path: entry.url },
      ])
    ),
  ]
}

export default function BlogPostPage({ params }: Route.ComponentProps) {
  const entry = getEntry("blog", params.slug)!
  const fm = entry.frontmatter
  return (
    <BlogLayout
      meta={{
        title: fm.title,
        description: String(fm.description ?? ""),
        date: String(fm.date),
        image: String(fm.image ?? ""),
      }}
    >
      <Suspense fallback={null}>
        <MdxContent file={entry.file} />
      </Suspense>
    </BlogLayout>
  )
}
