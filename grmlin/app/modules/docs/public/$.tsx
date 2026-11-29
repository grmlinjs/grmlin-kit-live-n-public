import { ChevronRightIcon } from "lucide-react"
import { Suspense } from "react"
import { data, Link } from "react-router"

import { DocsPager } from "../components/docs-pager-nav"
import { DocsToc } from "../components/docs-toc-nav"
import { MdxContent } from "~/features/content/components/content-mdx-layout"
import {
  docsSectionOf,
  getEntry,
  loadMdx,
} from "~/features/content/content-entries"
import { breadcrumbs, jsonLd, seo } from "~/lib/seo"

import type { Route } from "./+types/$"

const slugOf = (params: Record<string, string | undefined>) =>
  (params["*"] ?? "").replace(/\/$/, "")

// Runs at build time (every doc is prerendered): unknown slugs are 404s.
export function loader({ params }: Route.LoaderArgs) {
  if (!getEntry("docs", slugOf(params)))
    throw data("Not Found", { status: 404 })
  return null
}

// Client navigation: fetch the page's chunk before showing it (no spinner flash).
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const entry = getEntry("docs", slugOf(params))
  if (entry) await loadMdx(entry.file)
  return null
}

export function meta({ params }: Route.MetaArgs) {
  const entry = getEntry("docs", slugOf(params))
  if (!entry) return seo({ title: "Not found", noindex: true })
  return [
    ...seo({
      title: entry.frontmatter.title,
      description:
        typeof entry.frontmatter.description === "string"
          ? entry.frontmatter.description
          : undefined,
      path: entry.url,
    }),
    // Docs › page in search results, like the breadcrumb on the page.
    jsonLd(
      breadcrumbs([
        { name: "Docs", path: "/docs" },
        ...(entry.url === "/docs"
          ? []
          : [{ name: entry.frontmatter.title, path: entry.url }]),
      ])
    ),
  ]
}

export default function DocsPage({ params }: Route.ComponentProps) {
  const entry = getEntry("docs", slugOf(params))!
  const section = docsSectionOf(entry.url)
  const description = entry.frontmatter.description as string | undefined
  return (
    <Suspense fallback={<div className="py-10" />}>
      <MdxContent file={entry.file}>
        {(page, mod) => (
          <div className="flex gap-10 py-8 lg:py-10">
            <article className="min-w-0 flex-1">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 text-sm text-muted-foreground"
              >
                <Link to="/docs" className="hover:text-foreground">
                  Docs
                </Link>
                {section?.title && (
                  <>
                    <ChevronRightIcon className="size-3.5" />
                    <span>{section.title}</span>
                  </>
                )}
              </nav>
              <h1 className="mt-3 text-3xl tracking-tight md:text-4xl">
                {entry.frontmatter.title}
              </h1>
              {description && (
                <p className="mt-3 text-lg leading-snug text-muted-foreground">
                  {description}
                </p>
              )}
              <div className="prose mt-8 max-w-none prose-neutral dark:prose-invert prose-headings:tracking-tight prose-a:underline-offset-4 prose-code:before:content-none prose-code:after:content-none">
                {page}
              </div>
              <DocsPager url={entry.url} />
            </article>
            <aside className="sticky top-16 hidden h-fit w-56 shrink-0 py-2 xl:block">
              <DocsToc items={mod.toc} />
            </aside>
          </div>
        )}
      </MdxContent>
    </Suspense>
  )
}
