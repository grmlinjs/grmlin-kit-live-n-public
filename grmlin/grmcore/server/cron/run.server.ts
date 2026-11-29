// Runs one cron job by name: timing, logging and error reporting in one place.
// Every trigger (Netlify schedule, Cloudflare cron, Node timer, /api/cron,
// Studio → Cron) ends up here.
import config from "~grmcore/current"
import { reportError } from "~grmcore/server/monitoring/report.server"

import { jobs } from "./jobs.server"

export type CronTrigger = "schedule" | "http" | "studio"

export type CronRunResult =
  | { ok: true; job: string; ms: number; result: unknown }
  | { ok: false; job: string; ms: number; error: string }

/** Job names in grmlin.config.ts → cron. */
export const scheduledJobs = () => Object.keys(config.cron ?? {})

/** Jobs whose schedule is exactly `cron` (Cloudflare passes the expression). */
export const jobsForSchedule = (cron: string) =>
  Object.entries(config.cron ?? {})
    .filter(([, schedule]) => schedule.trim() === cron.trim())
    .map(([name]) => name)

export async function runCronJob(
  name: string,
  trigger: CronTrigger,
  scheduledAt = new Date()
): Promise<CronRunResult> {
  const started = Date.now()
  const job = Object.hasOwn(jobs, name) ? jobs[name] : undefined
  if (!job || !(name in (config.cron ?? {}))) {
    return {
      ok: false,
      job: name,
      ms: 0,
      error: job
        ? `"${name}" is not listed in grmlin.config.ts → cron`
        : `No job "${name}" in grmcore/server/cron/jobs.server.ts`,
    }
  }
  try {
    const result = await job({ scheduledAt })
    const ms = Date.now() - started
    console.log(`[cron] ${name} ok in ${ms}ms (${trigger})`, result ?? "")
    return { ok: true, job: name, ms, result: result ?? null }
  } catch (error) {
    const ms = Date.now() - started
    console.error(`[cron] ${name} failed after ${ms}ms (${trigger})`, error)
    await reportError(error, { tags: { cron: name, trigger } })
    return { ok: false, job: name, ms, error: (error as Error).message }
  }
}
