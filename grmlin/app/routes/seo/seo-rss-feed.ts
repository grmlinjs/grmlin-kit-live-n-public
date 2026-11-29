// /blog/rss.xml and /changelog/rss.xml: RSS 2.0 feeds, prerendered at build
// time. Feed readers (and tools like Slack or Zapier) pick up new posts and
// changes from here. Newest first, title + summary + link per entry.
import { entries } from "virtual:grmlin/content"

import { publicConfig } from "~/config/public"
import { siteConfig } from "~/config/site"

const FEEDS = {
  blog: { title: "Blog", about: "New posts" },
  changelog: { title: "Changelog", about: "What's new" },
} as const

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!
  )

/** "2026-11-27" → "Fri, 27 Nov 2026 00:00:00 GMT" (RSS wants RFC 822 dates). */
const rssDate = (day: string) => new Date(`${day}T00:00:00Z`).toUTCString()

export function loader({ request }: { request: Request }) {
  const collection = new URL(request.url).pathname.startsWith("/changelog")
    ? "changelog"
    : "blog"
  if (!publicConfig.modules[collection])
    return new Response("Not Found", { status: 404 })
  const origin = publicConfig.siteUrl
  const feed = FEEDS[collection]
  const items = entries
    .filter((e) => e.collection === collection)
    .map((e) => {
      const url = `${origin}${e.url}`
      const date = String(e.frontmatter.date ?? "")
      return [
        "    <item>",
        `      <title>${escape(e.frontmatter.title)}</title>`,
        `      <link>${escape(url)}</link>`,
        `      <guid isPermaLink="true">${escape(url)}</guid>`,
        date ? `      <pubDate>${rssDate(date)}</pubDate>` : "",
        `      <description>${escape(String(e.frontmatter.description ?? ""))}</description>`,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n")
    })
  const self = `${origin}/${collection}/rss.xml`
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${siteConfig.name} ${feed.title}`)}</title>
    <link>${escape(`${origin}/${collection}`)}</link>
    <description>${escape(`${feed.about} from ${siteConfig.name}`)}</description>
    <atom:link href="${escape(self)}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}
