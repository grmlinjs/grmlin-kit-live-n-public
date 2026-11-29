// ============================================================
// Serve a published site for a <slug>.<domain> request
// ============================================================
// Core's host routing (grmcore/server/hosts.server.ts) calls this for every
// subdomain request, on every runtime. Pages are static HTML with no
// JavaScript and a strict CSP, cached at the edge.
// ============================================================

import { eq } from "drizzle-orm"
import QRCode from "qrcode"

import grmlinConfig from "~grmcore/current"
import type { SubdomainHandler } from "~grmcore/modules/api"
import { db } from "~neon/db.server"
import { env } from "~grmcore/server/env.server"

import { renderSiteHtml } from "../sites-html-render"
import { site } from "../schema"
import {
  siteContentSchema,
  siteDesignSchema,
  type SiteType,
} from "../sites-site-model"
import { toVcard } from "../sites-vcard-format"

/** Sites run no scripts at all: user content can't become an XSS vector. */
const securityHeaders = () => ({
  // Images: any https URL, inline, and the app's own origin (its /seed and
  // /uploads files, which in development are plain http://localhost).
  "Content-Security-Policy": `default-src 'none'; img-src https: data: ${new URL(env().APP_URL).origin}; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
})
// Edge-cached for a minute, served stale while refreshing for a day.
const CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=86400"

const notFound = (slug: string) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not found</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;color:#555"><p>No page at <strong>${slug.replace(/[^a-z0-9-]/g, "")}</strong> yet.</p></body>`,
    {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        ...securityHeaders(),
        "Cache-Control": "public, max-age=0, s-maxage=30",
      },
    }
  )

export const serveSubdomain: SubdomainHandler = async (
  _request,
  { subdomain: slug, host, pathname }
) => {
  if (pathname === "/robots.txt") {
    return new Response("User-agent: *\nAllow: /\n", {
      headers: { "Content-Type": "text/plain", "Cache-Control": CACHE },
    })
  }
  if (pathname !== "/" && pathname !== "/contact.vcf") {
    return new Response(null, { status: 301, headers: { Location: "/" } })
  }

  const [row] = await db()
    .select()
    .from(site)
    .where(eq(site.slug, slug))
    .limit(1)
  if (!row || !row.published) return notFound(slug)

  const content = siteContentSchema.parse(row.content)
  const design = siteDesignSchema.parse(row.design)
  const protocol =
    host.startsWith("localhost") || host.includes(".localhost")
      ? "http"
      : "https"
  const url = `${protocol}://${host}/`

  if (pathname === "/contact.vcf") {
    return new Response(toVcard(content, url), {
      headers: {
        "Content-Type": "text/vcard; charset=utf-8",
        "Content-Disposition": `attachment; filename="${slug}.vcf"`,
        "Cache-Control": CACHE,
      },
    })
  }

  const qrSvg =
    row.type === "vcard"
      ? await QRCode.toString(url, { type: "svg", margin: 0 })
      : undefined
  const html = renderSiteHtml({
    type: row.type as SiteType,
    content,
    design,
    url,
    qrSvg,
    poweredBy: { name: grmlinConfig.name, url: env().APP_URL },
  })
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": CACHE,
      ...securityHeaders(),
    },
  })
}
