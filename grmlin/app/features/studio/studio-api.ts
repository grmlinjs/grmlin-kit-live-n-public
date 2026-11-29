// Client for the Grmlin Studio dev API (/__grmlin/api/*, see grmcore/studio/api.ts).
import type { GrmlinConfig } from "~grmcore/config"
import type { ContentEntry } from "~grmcore/content"
import type { Credential, EnvStatus } from "~grmcore/studio/registry"

export type StudioState = {
  config: GrmlinConfig
  env: EnvStatus
  /** Generated from config (e.g. billing product ids per plan). */
  extraCredentials: Credential[]
  neon: { projectId?: string; branch?: string; orgId?: string } | null
  envFile: string
  hasAuthSecret: boolean
  /** Every folder in app/modules, on or off. */
  modules: {
    id: string
    title: string
    description: string
    dependsOn: string[]
    enabled: boolean
  }[]
}

export type ContentList = {
  collections: GrmlinConfig["content"]
  entries: ContentEntry[]
}
export type ContentFile = { frontmatter: Record<string, unknown>; body: string }
export type SiteSettings = {
  tagline: string
  description: string
  email: string
  social: { github: string; x: string; youtube: string; linkedin: string }
  primary: string
}
export type TestResult = { ok: boolean; message: string }
export type DatabaseStatus = {
  neon: StudioState["neon"]
  migrations: { files: string[]; applied: number | null; error: string | null }
}

export async function studio<T>(
  path: string,
  init: RequestInit & { json?: unknown } = {}
): Promise<T> {
  const { json, ...rest } = init
  const res = await fetch(`/__grmlin/api${path}`, {
    ...rest,
    headers: {
      "X-Grmlin-Studio": "1",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...rest.headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok)
    throw new Error(
      (data as { error?: string }).error ?? `Studio API ${res.status}`
    )
  return data as T
}

/** Edits grmlin.config.ts. Vite restarts the dev server and the page reloads. */
export async function patchConfig(
  patches: { path: string[]; value: unknown }[]
) {
  await studio("/config", { method: "POST", json: { patches } })
}

export type CronState = {
  target: GrmlinConfig["target"]
  mode: GrmlinConfig["mode"]
  /** grmlin.config.ts → cron */
  scheduled: Record<string, string>
  /** Job functions in grmcore/server/cron/jobs.server.ts */
  code: string[]
}
export type CronRun =
  | { ok: true; job: string; ms: number; result: unknown }
  | { ok: false; job: string; ms: number; error: string }
