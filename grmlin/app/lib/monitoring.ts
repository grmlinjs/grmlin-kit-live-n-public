// ============================================================
// Browser error reporting (Sentry), loaded only when it's on
// ============================================================
// On when grmlin.config.ts → integrations.errors is "sentry" AND
// PUBLIC_SENTRY_DSN is set, in production builds. The SDK is a lazy chunk, so
// it costs nothing when off and never delays the first paint.
// Server errors are reported by grmcore/server/monitoring/report.server.ts.
// ============================================================
import { publicConfig } from "~/config/public"

type Sentry = typeof import("./sentry.client")

let sdk: Promise<Sentry> | null = null
// Errors that happen before the SDK has loaded (it's a lazy chunk).
const early: unknown[] = []

export function initMonitoring() {
  const options = publicConfig.integrations.sentry
  if (!options || !import.meta.env.PROD || typeof window === "undefined") return
  const keep = (e: ErrorEvent | PromiseRejectionEvent) =>
    early.push("reason" in e ? e.reason : e.error)
  window.addEventListener("error", keep)
  window.addEventListener("unhandledrejection", keep)
  sdk ??= import("./sentry.client").then((Sentry) => {
    Sentry.init({
      dsn: options.dsn,
      environment: options.environment,
      tracesSampleRate: options.tracesSampleRate,
      integrations:
        options.tracesSampleRate > 0
          ? [Sentry.browserTracingIntegration()]
          : [],
      // Same-origin API calls carry the trace header; third parties don't.
      tracePropagationTargets: [/^\//],
    })
    window.removeEventListener("error", keep)
    window.removeEventListener("unhandledrejection", keep)
    for (const error of early.splice(0)) Sentry.captureException(error)
    return Sentry
  })
}

/** Report an error that was caught (error boundaries, failed actions…). */
export function reportClientError(error: unknown) {
  if (import.meta.env.DEV) console.error(error)
  void sdk?.then((Sentry) => Sentry.captureException(error))
}

/** Tag events with the signed-in user's id (never the email). */
export function setMonitoringUser(id: string | null) {
  void sdk?.then((Sentry) => Sentry.setUser(id ? { id } : null))
}
