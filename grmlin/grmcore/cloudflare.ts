// ============================================================
// Cloudflare Workers config, generated from grmlin.config.ts
// ============================================================
// wrangler.jsonc holds what you edit (name, routes, vars). The build adds the
// parts Grmlin knows: the Worker entry, static assets, cron triggers from
// grmlin.config.ts → cron, and NODE_ENV=production.
//   mode "spa" → grmcore/build.ts writes build/cloudflare/wrangler.json
//   mode "ssr" → @cloudflare/vite-plugin (vite.config.ts) writes build/server/wrangler.json
// Either way `wrangler deploy` finds it via .wrangler/deploy/config.json.
// ============================================================
import { readFileSync } from "node:fs"
import { join } from "node:path"

import ts from "typescript"

import type { GrmlinConfig } from "./config.ts"
import { cronError } from "./cron.ts"

type WorkerConfig = Record<string, unknown> & {
  vars?: Record<string, string>
  assets?: Record<string, unknown>
}

/** wrangler.jsonc (comments + trailing commas allowed). */
export function readWranglerConfig(root: string): WorkerConfig {
  const file = join(root, "wrangler.jsonc")
  const { config, error } = ts.parseConfigFileTextToJson(
    file,
    readFileSync(file, "utf8")
  )
  if (error)
    throw new Error(
      `wrangler.jsonc: ${ts.flattenDiagnosticMessageText(error.messageText, "\n")}`
    )
  return config as WorkerConfig
}

/** Unique cron schedules; throws on an invalid expression. */
export function cronTriggers(config: GrmlinConfig): string[] {
  for (const [name, schedule] of Object.entries(config.cron ?? {})) {
    const error = cronError(schedule)
    if (error) throw new Error(`grmlin.config.ts → cron.${name}: ${error}`)
  }
  return [...new Set(Object.values(config.cron ?? {}).map((s) => s.trim()))]
}

/** The parts of the Worker config Grmlin owns. */
export function grmlinWorkerConfig(
  config: GrmlinConfig,
  user: WorkerConfig,
  paths: {
    main: string
    assets?: string
    /** A module answers <name>.<domain> (grmcore/modules: subdomainModule). */
    subdomains: boolean
  }
): WorkerConfig {
  return {
    main: paths.main,
    assets: {
      ...(paths.assets ? { directory: paths.assets } : {}),
      binding: "ASSETS",
      // Subdomain pages share paths with the website (/), so the Worker must
      // see every request first. Without them, files are served before it.
      run_worker_first: paths.subdomains,
      ...user.assets,
    },
    triggers: { crons: cronTriggers(config) },
    vars: { NODE_ENV: "production", ...user.vars },
  }
}
