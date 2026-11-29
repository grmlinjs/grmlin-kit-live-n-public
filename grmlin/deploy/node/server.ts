// ============================================================
// Production server for mode "ssr" + target "node" (bun run start / Docker)
// ============================================================
// Order: subdomains (core host routing) → static + prerendered files → React Router.
// Also runs grmlin.config.ts → cron in-process (set GRMLIN_CRON=off on all
// but one instance if you run several).
// Built by grmcore/build.ts into build/node/server.mjs.
// ============================================================

import { readFile, stat } from "node:fs/promises"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"
import { pathToFileURL } from "node:url"

import { createRequestListener } from "@remix-run/node-fetch-server"
import { createRequestHandler, type ServerBuild } from "react-router"

import config from "~grmcore/current"
import { withSecurityHeaders } from "~grmcore/security-headers"
import { cronMatches, parseCron } from "~grmcore/cron"
import { runCronJob } from "~grmcore/server/cron/run.server"
import { serveHost } from "~grmcore/server/hosts.server"

const root = process.cwd()
const clientDir = join(root, "build/client")
const serverBuild = join(root, "build/server/index.js")

const build = (await import(
  /* @vite-ignore */ pathToFileURL(serverBuild).href
)) as ServerBuild
const handle = createRequestHandler(build, "production")

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".data": "text/x-script",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
}

async function staticFile(pathname: string): Promise<Response | null> {
  const clean = normalize(decodeURIComponent(pathname)).replace(
    /^(\.\.[/\\])+/,
    ""
  )
  for (const candidate of [clean, join(clean, "index.html"), `${clean}.html`]) {
    const file = join(clientDir, candidate)
    if (!file.startsWith(clientDir)) return null
    const info = await stat(file).catch(() => null)
    if (!info?.isFile()) continue
    const immutable = pathname.startsWith("/assets/")
    return new Response(await readFile(file), {
      headers: {
        "Content-Type": MIME[extname(file)] ?? "application/octet-stream",
        "Cache-Control": immutable
          ? "public, max-age=31536000, immutable"
          : "public, max-age=0, s-maxage=86400",
      },
    })
  }
  return null
}

async function respond(request: Request) {
  // <name>.<domain> → the module that answers subdomains.
  const hosted = await serveHost(request)
  if (hosted) return hosted
  if (request.method === "GET" || request.method === "HEAD") {
    const file = await staticFile(new URL(request.url).pathname)
    if (file) return file
  }
  return handle(request)
}

const listener = createRequestListener(async (request) =>
  withSecurityHeaders(await respond(request))
)

const port = Number(process.env.PORT ?? 3000)
createServer(listener).listen(port, () =>
  console.log(`[grmlin] http://localhost:${port}`)
)

// ── Cron: check every minute, on the minute (UTC) ───────────
const schedules = Object.entries(config.cron ?? {}).map(
  ([name, expr]) => [name, parseCron(expr)] as const
)
if (schedules.length && process.env.GRMLIN_CRON !== "off") {
  const tick = () => {
    const now = new Date()
    for (const [name, schedule] of schedules)
      if (cronMatches(schedule, now)) void runCronJob(name, "schedule", now)
    setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
  }
  setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
  console.log(`[grmlin] cron: ${schedules.map(([n]) => n).join(", ")}`)
}
