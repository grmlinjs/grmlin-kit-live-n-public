// ============================================================
// Cloudflare Worker for mode "spa" + target "cloudflare"
// ============================================================
// Static assets (website, blog, docs, the client app) are served by
// Cloudflare straight from build/client. This Worker handles the rest:
//   <slug>.domain.com → public sites
//   /api/*            → the API router
//   anything else     → the SPA shell (/__spa-fallback.html)
// Built by grmcore/build.ts into build/cloudflare/worker.mjs.
// ============================================================
import { handleApi } from "~grmcore/server/api/router.server"

import { withSecurityHeaders } from "~grmcore/security-headers"

import { applyEnv, asset, scheduled, site, type Env } from "./shared"

async function handle(request: Request, env: Env): Promise<Response> {
  const page = await site(request)
  if (page) return page
  const url = new URL(request.url)
  if (url.pathname.startsWith("/api/")) return handleApi(request)
  const file = await asset(request, env)
  if (file) return file
  // A client-rendered route (/app/…, /studio/…): the SPA shell boots it.
  const shell = await env.ASSETS.fetch(new URL("/__spa-fallback.html", url))
  return new Response(shell.body, {
    status: shell.ok ? 200 : shell.status,
    headers: shell.headers,
  })
}

export default {
  async fetch(request: Request, env: Env) {
    applyEnv(env)
    return withSecurityHeaders(await handle(request, env))
  },
  scheduled,
}
