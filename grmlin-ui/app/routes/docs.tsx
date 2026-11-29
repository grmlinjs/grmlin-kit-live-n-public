import { useFumadocsLoader } from "fumadocs-core/source/client"
import { DocsLayout } from "fumadocs-ui/layouts/docs"
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page"
import { ArrowUpRight } from "lucide-react"
import { use } from "react"

import type { Route } from "./+types/docs"

import { DocsFooter } from "@/components/docs-footer"
import { MarkdownActions } from "@/components/markdown-actions"
import { Folder, Item } from "@/components/sidebar-components"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config"
import { baseOptions } from "@/lib/layout.shared"
import { breadcrumbs, seo } from "@/lib/seo"
import { docs, source } from "@/lib/source"
import { getMDXComponents } from "@/mdx-components"

// Runs at build time for every page (they're all prerendered).
export async function loader({ params }: Route.LoaderArgs) {
  const slugs = params["*"].split("/").filter((v) => v.length > 0)
  const page = source.getPage(slugs)
  if (!page) throw new Response("Not found", { status: 404 })
  return {
    path: page.path,
    url: page.url,
    title: page.data.title,
    description: page.data.description ?? "",
    markdown: await page.data.getText("raw"),
    links: (page.data as { links?: { docs?: string; api?: string } }).links ?? null,
    pageTree: await source.serializePageTree(source.getPageTree()),
  }
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return []
  const { title, description, url } = loaderData
  const isComponent = url.startsWith("/docs/components/")
  return seo({
    // Component pages lead with what people search: "React Button component".
    title: isComponent ? `React ${title} component · Grmlin UI` : `${title} · ${siteConfig.name}`,
    description: description || `${title} in Grmlin UI, free shadcn/ui-style React components on Base UI.`,
    path: url,
    jsonLd: [
      breadcrumbs([
        { name: "Grmlin UI", path: "/" },
        // There's no /docs page: the docs start at the introduction.
        { name: "Docs", path: "/docs/get-started/introduction" },
        ...(url === "/docs/get-started/introduction" ? [] : [{ name: title, path: url }]),
      ]),
    ],
  })
}

type PageLinks = { docs?: string; api?: string } | null

function Content({
  path,
  markdown,
  links,
}: {
  path: string
  markdown: string
  links: PageLinks
}) {
  const page = docs.getPage(path)
  if (!page) throw new Error(`unknown page: ${path}`)
  // Content loads lazily (one chunk per page).
  const { toc } = use(page.load())
  const Mdx = page.body

  return (
    <DocsPage toc={toc} footer={{ enabled: true, component: <DocsFooter /> }}>
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-4">
          <DocsTitle className="text-4xl">{page.title}</DocsTitle>
          <MarkdownActions content={markdown} className="hidden lg:flex" />
        </div>
        <DocsDescription className="mt-3 mb-5">{page.description}</DocsDescription>
        <MarkdownActions content={markdown} className="lg:hidden" />
        <div className="mb-8 flex items-center gap-2">
          {links?.docs && (
            <Button
              variant="secondary"
              className="h-6 gap-1.5 !px-2 text-xs"
              render={<a href={links.docs} target="_blank" rel="noopener noreferrer" />}
            >
              Docs <ArrowUpRight className="size-3" />
            </Button>
          )}
          {links?.api && (
            <Button
              variant="secondary"
              className="h-6 gap-1.5 !px-2 text-xs"
              render={<a href={links.api} target="_blank" rel="noopener noreferrer" />}
            >
              API Reference <ArrowUpRight className="size-3" />
            </Button>
          )}
        </div>
      </div>
      <DocsBody>
        <Mdx components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  )
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const { path, pageTree, markdown, links } = useFumadocsLoader(loaderData)
  return (
    <DocsLayout {...baseOptions} tree={pageTree} sidebar={{ components: { Folder, Item } }}>
      <Content path={path} markdown={markdown} links={links} />
    </DocsLayout>
  )
}
