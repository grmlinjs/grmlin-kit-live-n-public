// The few Sentry functions Grmlin uses. Imported lazily by ./monitoring.ts;
// named re-exports let the bundler drop the rest of the SDK.
export {
  browserTracingIntegration,
  captureException,
  init,
  setUser,
} from "@sentry/react"
