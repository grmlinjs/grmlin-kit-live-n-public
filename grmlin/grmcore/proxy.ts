// ============================================================
// Paths another site serves under your domain (Netlify only)
// ============================================================
// Used by grmcore/build.ts. Docs: docs.grmlin.org/deployment ("Show another
// site on your domain").
// ============================================================

/**
 * Paths served by another site, under your domain (Netlify only). Set in the
 * environment, not the code, so a copy of your project doesn't carry them:
 *   PROXY_SITE=https://my-other-site.netlify.app
 *   PROXY_PATHS=/free-starter-kits,/react-native-starter-kits
 * Each path and everything under it is fetched from PROXY_SITE; the address
 * bar keeps your domain. Returns the lines for build/client/_redirects.
 */
export function proxyRules(site = process.env.PROXY_SITE, paths = process.env.PROXY_PATHS) {
  const list = (paths ?? "").split(/[\s,]+/).filter(Boolean)
  if (!list.length) return []
  const target = (site ?? "").trim().replace(/\/+$/, "")
  if (!/^https:\/\/[^/\s]+$/.test(target))
    throw new Error(`[grmlin] PROXY_SITE must be an https:// address with no path (got "${site ?? ""}")`)
  return list.flatMap((raw) => {
    const p = "/" + raw.replace(/^\/+|\/+$/g, "")
    if (p === "/" || /^\/(api|assets)(\/|$)/.test(p) || /[*:]/.test(p))
      throw new Error(`[grmlin] PROXY_PATHS: "${raw}" can't be proxied (not /, /api, /assets, * or :)`)
    // 200! = a rewrite that wins even over a file with the same name.
    return [`${p}  ${target}${p}  200!`, `${p}/*  ${target}${p}/:splat  200!`]
  })
}

/**
 * The other site's sitemaps, for robots.txt: PROXY_SITEMAPS, comma-separated
 * paths on your domain (under PROXY_PATHS, so the proxy serves them), e.g.
 * "/free-starter-kits/sitemap.xml". Google reads every `Sitemap:` line in
 * robots.txt, so those pages get found without merging the two sitemaps.
 */
export function proxySitemaps(origin: string, sitemaps = process.env.PROXY_SITEMAPS) {
  return (sitemaps ?? "")
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((raw) => {
      const p = "/" + raw.replace(/^\/+/, "")
      if (/^\/\//.test(raw) || /:/.test(raw)) throw new Error(`[grmlin] PROXY_SITEMAPS takes paths on your own domain, like /docs/sitemap.xml (got "${raw}")`)
      return `${origin.replace(/\/+$/, "")}${p}`
    })
}
