# Sentry: errors, tracing, replays, source maps

Source: https://docs.sentry.io/platforms/javascript/guides/react-router/ (+ manual setup,
source maps, Cloudflare). Reviewed 2026-11-22.

## Packages

```bash
bun add @sentry/react-router @sentry/profiling-node     # Node
bun add @sentry/react-router @sentry/cloudflare         # Workers (≥ 11.13, RR ≥ 7.15)
npx react-router reveal                                 # expose entry.client/entry.server
# or the wizard: npx @sentry/wizard@latest -i reactRouter
```

## Client (`app/entry.client.tsx`)

- `Sentry.init({ dsn, integrations: [reactRouterTracingIntegration(), replayIntegration(), feedbackIntegration()], tracesSampleRate, tracePropagationTargets: [/^\//], replaysSessionSampleRate: 0.1, replaysOnErrorSampleRate: 1.0 })`
- `<HydratedRouter onError={Sentry.sentryOnError} />`

## Server (Node)

- `instrument.server.mjs` at the project root: `Sentry.init({ dsn, integrations: [nodeProfilingIntegration()], tracesSampleRate })`.
- Load it first: `NODE_OPTIONS='--import ./instrument.server.mjs' react-router-serve …`.
  On hosts without `NODE_OPTIONS` (Netlify, Vercel), `import "../instrument.server"` at the top
  of `entry.server.tsx`. Auto-instrumentation is then partial.
- `entry.server.tsx`:
  ```ts
  const handleRequest = Sentry.createSentryHandleRequest({ ServerRouter, renderToPipeableStream, createReadableStreamFromReadable });
  export default handleRequest;
  export const handleError = Sentry.createSentryHandleError({ logErrors: false });
  export const instrumentations = [Sentry.createSentryServerInstrumentation()];
  ```

## Server (Cloudflare)

- Plugin order: `cloudflare()`, then `reactRouter()`, then `sentryCloudflareVitePlugin()`, then `sentryReactRouter()`.
- `instrument.server.ts` exports `defineCloudflareOptions((env) => ({ dsn, tracesSampleRate }))`.
- Import from `@sentry/react-router/cloudflare` and use `renderToReadableStream`. Needs `nodejs_compat`.

## Source maps (production builds only)

- `vite.config.ts`: `sentryReactRouter({ org, project, authToken: process.env.SENTRY_AUTH_TOKEN }, config)` after `reactRouter()`.
- `react-router.config.ts`: `buildEnd: async (args) => sentryOnBuildEnd(args)`.
- Vite doesn't put `.env` into `process.env` for the config. Use `loadEnv`, or `.env.sentry-build-plugin`.

## Grmlin plan

- Make it **optional**: with no `SENTRY_DSN`, skip init and the source-map upload, so the
  template builds cleanly without it.
- Env: `SENTRY_DSN` (server), `VITE_SENTRY_DSN` (client), `SENTRY_ORG`, `SENTRY_PROJECT`,
  `SENTRY_AUTH_TOKEN` (CI only), `SENTRY_TRACES_SAMPLE_RATE`,
  `SENTRY_REPLAYS_SESSION_SAMPLE_RATE` / `SENTRY_REPLAYS_ON_ERROR_SAMPLE_RATE` (Cal.diy uses the same knobs).
- Tag the user from the session (`Sentry.setUser({ id })`), using the ID only, not the email.
- Unknown: the docs pages read don't cover prerendered routes or SPA mode.
