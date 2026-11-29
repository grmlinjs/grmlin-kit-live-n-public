// Pieces both Cloudflare Workers entries share (spa.ts, ssr.ts).
import { jobsForSchedule, runCronJob } from "~grmcore/server/cron/run.server"
import { serveHost } from "~grmcore/server/hosts.server"

export type Env = {
  /** Static files from build/client (wrangler → assets.binding). */
  ASSETS: { fetch: (request: Request | URL | string) => Promise<Response> }
} & Record<string, unknown>

/**
 * Server code reads settings from process.env (one env() for every runtime).
 * Workers hand vars and secrets to the handler instead, so copy the text ones
 * over before anything runs. Cheap, and it picks up changed secrets.
 */
export function applyEnv(env: Env) {
  for (const [key, value] of Object.entries(env))
    if (typeof value === "string" && process.env[key] !== value)
      process.env[key] = value
}

export type Ctx = { waitUntil(promise: Promise<unknown>): void }

/** <name>.domain.com → the module that answers subdomains, else null. */
export const site = (request: Request) => serveHost(request)

/** A static file from build/client, or null when there is none. */
export async function asset(request: Request, env: Env) {
  if (request.method !== "GET" && request.method !== "HEAD") return null
  const response = await env.ASSETS.fetch(request)
  return response.status === 404 ? null : response
}

/** Cron triggers (wrangler → triggers.crons, generated from grmlin.config.ts). */
export function scheduled(
  controller: { cron: string; scheduledTime: number },
  env: Env,
  ctx: Ctx
) {
  applyEnv(env)
  const names = jobsForSchedule(controller.cron)
  ctx.waitUntil(
    Promise.all(
      names.map((name) =>
        runCronJob(name, "schedule", new Date(controller.scheduledTime))
      )
    )
  )
}
