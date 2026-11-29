// ============================================================
// Cloudflare Worker for mode "ssr" + target "cloudflare"
// ============================================================
// Order: site subdomains → static/prerendered files → React Router (SSR + /api).
// Built by @cloudflare/vite-plugin during `react-router build` (see
// vite.config.ts); `wrangler deploy` uploads it.
// ============================================================
import { createRequestHandler } from "react-router"

import { withSecurityHeaders } from "~grmcore/security-headers"

import { applyEnv, asset, scheduled, site, type Env } from "./shared"

const render = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE
)

async function handle(request: Request, env: Env): Promise<Response> {
  const page = await site(request)
  if (page) return page
  const file = await asset(request, env)
  if (file) return file
  return render(request)
}

export default {
  async fetch(request: Request, env: Env) {
    applyEnv(env)
    return withSecurityHeaders(await handle(request, env))
  },
  scheduled,
}
