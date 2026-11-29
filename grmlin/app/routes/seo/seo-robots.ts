import { proxySitemaps } from "~grmcore/proxy"

import { publicConfig } from "~/config/public"

export function loader() {
  const origin = publicConfig.siteUrl
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /app",
    "Disallow: /studio",
    "Disallow: /portal",
    "Disallow: /invite",
    "Disallow: /api",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    // A site shown on this domain through PROXY_PATHS lists its own pages.
    ...proxySitemaps(origin).map((url) => `Sitemap: ${url}`),
    "",
  ].join("\n")
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
