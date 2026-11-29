// ============================================================
// Server error reporting: Sentry, with no SDK
// ============================================================
// One `fetch` to Sentry's envelope endpoint, so it runs the same on Node,
// Netlify Functions and Cloudflare Workers (the official server SDKs differ per
// runtime). Sent only when grmlin.config.ts → integrations.errors is
// "sentry" and SENTRY_DSN is set; otherwise errors still go to the console.
//
// Covers what a solo dev needs from the server: the error, a stack trace, the
// request and tags. Want tracing/profiling too? Swap this file's body for the
// SDK of your runtime; every caller only uses reportError().
//
// Reports from: the /api router, SSR render/loaders (entry.server handleError),
// and cron jobs. The browser side is app/lib/monitoring.ts.
// ============================================================

// Relative, not ~grmcore/current: Studio loads this file outside Vite.
import grmlinConfig from "../../current.ts"

type Context = {
  request?: Request
  /** Searchable key/values, e.g. { cron: "cleanup" }. */
  tags?: Record<string, string>
  /** Extra data shown on the event. */
  extra?: Record<string, unknown>
  /** Only the id: never send emails or names. */
  userId?: string
  /** Defaults to process.env.SENTRY_DSN (Studio's test passes its own). */
  dsn?: string
}

type Dsn = { endpoint: string; dsn: string }

function parseDsn(raw: string | undefined): Dsn | null {
  if (!raw) return null
  try {
    const url = new URL(raw)
    const projectId = url.pathname.replace(/^\/+|\/+$/g, "")
    if (!url.username || !projectId) return null
    return {
      dsn: raw,
      endpoint: `${url.protocol}//${url.host}/api/${projectId}/envelope/?sentry_key=${url.username}&sentry_version=7`,
    }
  } catch {
    return null
  }
}

// V8 stack lines: "    at fn (file:line:col)" or "    at file:line:col"
const FRAME = /^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?$/

function frames(stack: string | undefined) {
  if (!stack) return undefined
  const out = stack
    .split("\n")
    .map((line) => FRAME.exec(line))
    .filter((m): m is RegExpExecArray => m !== null)
    .map(([, fn, file, line, col]) => ({
      function: fn || "?",
      filename: file,
      lineno: Number(line),
      colno: Number(col),
      in_app: !file!.includes("node_modules") && !file!.startsWith("node:"),
    }))
  // Sentry wants the oldest frame first.
  return out.length ? { frames: out.reverse() } : undefined
}

function exceptionOf(error: unknown) {
  const values = []
  let current: unknown = error
  // Follow `cause` chains (a few levels) so wrapped errors keep their origin.
  for (let i = 0; i < 5 && current; i++) {
    const e =
      current instanceof Error ? current : new Error(String(current ?? ""))
    values.unshift({
      type: e.name,
      value: e.message,
      stacktrace: frames(e.stack),
    })
    current = e.cause
  }
  return { values }
}

const id = () => crypto.randomUUID().replace(/-/g, "")

const SAFE_HEADERS = ["user-agent", "referer", "content-type", "accept"]

/** Send an error to Sentry. Never throws; resolves when sent (or after 2s). */
export async function reportError(
  error: unknown,
  ctx: Context = {}
): Promise<void> {
  // The same switch as the browser side (grmcore/public-config.ts).
  if (grmlinConfig.integrations.errors !== "sentry") return
  await sendToSentry(error, ctx)
}

/** Like reportError, but says what happened (Studio → Credentials → Test). */
export async function sendToSentry(
  error: unknown,
  ctx: Context = {}
): Promise<{ ok: boolean; message: string }> {
  const target = parseDsn(ctx.dsn ?? process.env.SENTRY_DSN)
  if (!target) return { ok: false, message: "No valid SENTRY_DSN" }
  try {
    const eventId = id()
    const request = ctx.request
      ? (() => {
          const url = new URL(ctx.request.url)
          return {
            // Query strings can carry tokens: keep the path only.
            url: `${url.origin}${url.pathname}`,
            method: ctx.request.method,
            headers: Object.fromEntries(
              SAFE_HEADERS.flatMap((h) => {
                const v = ctx.request!.headers.get(h)
                return v ? [[h, v]] : []
              })
            ),
          }
        })()
      : undefined
    const event = {
      event_id: eventId,
      timestamp: Date.now() / 1000,
      platform: "javascript",
      level: "error",
      logger: "grmlin",
      environment:
        process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "production",
      release: process.env.SENTRY_RELEASE || undefined,
      exception: exceptionOf(error),
      request,
      tags: { runtime: runtimeName(), ...ctx.tags },
      extra: ctx.extra,
      user: ctx.userId ? { id: ctx.userId } : undefined,
    }
    const envelope = [
      JSON.stringify({
        event_id: eventId,
        sent_at: new Date().toISOString(),
        dsn: target.dsn,
      }),
      JSON.stringify({ type: "event" }),
      JSON.stringify(event),
    ].join("\n")
    const res = await fetch(target.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-sentry-envelope" },
      body: envelope,
      signal: AbortSignal.timeout(2000),
    })
    return res.ok
      ? { ok: true, message: `Sent (event ${eventId.slice(0, 8)}…)` }
      : { ok: false, message: `Sentry answered ${res.status}` }
  } catch (e) {
    // Reporting must never break the request.
    return { ok: false, message: (e as Error).message }
  }
}

function runtimeName() {
  if (typeof navigator !== "undefined" && navigator.userAgent)
    return navigator.userAgent.startsWith("Cloudflare")
      ? "cloudflare-workers"
      : navigator.userAgent.split("/")[0]!.toLowerCase().replace(".js", "")
  return "node"
}
