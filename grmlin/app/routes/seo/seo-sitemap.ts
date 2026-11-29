import { entries } from "virtual:grmlin/content"

import { publicConfig } from "~/config/public"
import { withTrailingSlash } from "~/lib/seo-url"
import { websiteStaticPaths } from "~/config/website-paths"

// Prerendered at build time. URLs use PUBLIC_SITE_URL, or https://<domain> from grmlin.config.
export function loader() {
  const origin = publicConfig.siteUrl
  const { website, blog, docs, changelog } = publicConfig.modules
  const on = { blog, docs, legal: website, changelog }
  const paths = [
    ...(website ? websiteStaticPaths : []),
    ...(blog ? ["/blog"] : []),
    ...(changelog ? ["/changelog"] : []),
    ...entries.filter((e) => on[e.collection]).map((e) => e.url),
  ]
  const lastmod = (path: string) => {
    const e = entries.find((x) => x.url === path)
    const date = e?.frontmatter.updated ?? e?.frontmatter.date
    return date ? `<lastmod>${String(date)}</lastmod>` : ""
  }
  const urls = [...new Set(paths)]
    .map(
      (path) =>
        `  <url><loc>${origin}${path === "/" ? "" : withTrailingSlash(path)}</loc>${lastmod(path)}</url>`
    )
    .join("\n")
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  })
}
