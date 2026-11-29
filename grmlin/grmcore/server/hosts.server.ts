// ============================================================
// <name>.<domain> requests → the module that answers subdomains
// ============================================================
// Every runtime calls serveHost() before the app: the dev server, the Node
// server, the Cloudflare Worker, and (through the edge rewrite to /api/hosts)
// Netlify. Returns null when the request isn't for a subdomain, so the caller
// carries on with the normal app.
// ============================================================
import config from "~grmcore/current"
import { subdomainFromHost } from "~grmcore/hosts"
import { env } from "~grmcore/server/env.server"
import { subdomainHandler } from "~/modules/registry.server.generated"

/** Where the Netlify edge function rewrites subdomain requests to. */
export const HOSTS_PATH = "/api/hosts"

/**
 * Host of the incoming request: the Host header, which Netlify, Cloudflare
 * and most proxies pass through as the browser sent it. Never
 * x-forwarded-host by default: a client can set it, and a request to your
 * main domain claiming "x-forwarded-host: <site>.<domain>" would get that
 * site's pages, which a CDN could then cache for everyone. Behind a proxy
 * that rewrites Host, set HOST_HEADER to the header it puts the original in
 * (and overwrites), e.g. x-forwarded-host.
 */
export function requestHost(request: Request) {
  const header = env().HOST_HEADER?.toLowerCase()
  return (
    (header && request.headers.get(header)) ||
    request.headers.get("host") ||
    new URL(request.url).host
  )
}

export async function serveHost(request: Request): Promise<Response | null> {
  if (!subdomainHandler) return null
  const host = requestHost(request)
  const subdomain = subdomainFromHost(host, config.domain)
  if (!subdomain) return null
  // Behind the edge rewrite the path arrives as /api/hosts?p=<original>.
  const url = new URL(request.url)
  const pathname =
    url.pathname === HOSTS_PATH
      ? (url.searchParams.get("p") ?? "/")
      : url.pathname
  return subdomainHandler(request, { subdomain, host, pathname })
}

/** GET /api/hosts: the Netlify edge function's rewrite target. */
export async function hostsHandler(request: Request) {
  return (
    (await serveHost(request)) ??
    Response.json({ error: "Not a subdomain host" }, { status: 404 })
  )
}
