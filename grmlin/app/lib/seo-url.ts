// Kept apart from seo.ts (which reads the app config) so tests can load it.

/**
 * A page's path as it's actually served: with a trailing slash. Prerendered
 * pages are folders (`pricing/index.html`), and Netlify and Cloudflare answer
 * `/pricing` with a redirect to `/pricing/`. Canonical tags and the sitemap
 * must name the address that answers 200, or Google sees a redirect. Files
 * (`/rss.xml`) and `/` stay as they are.
 */
export const withTrailingSlash = (path: string) => {
  const [p, rest = ""] = path.split(/(?=[?#])/, 2)
  if (p === "/" || p!.endsWith("/") || /\.[a-z0-9]+$/i.test(p!)) return path
  return `${p}/${rest}`
}
