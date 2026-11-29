# PostHog: product analytics, feature flags

Source: https://posthog.com/docs/libraries/react-router (framework-mode guide, proxy, React).
Reviewed 2026-11-22.

## Packages

```bash
bun add posthog-js@1 @posthog/react@1 posthog-node@6
```

## Client (`app/entry.client.tsx`)

```tsx
posthog.init(import.meta.env.VITE_POSTHOG_PROJECT_TOKEN, {
  api_host: import.meta.env.VITE_POSTHOG_HOST,
  defaults: "2026-08-30",            // turns on automatic pageviews incl. client navigation
  tracing_headers: [window.location.hostname, "localhost"],
})
// <PostHogProvider client={posthog}><HydratedRouter /></PostHogProvider>
```

Vite: `ssr: { noExternal: ["posthog-js", "@posthog/react"] }`.

## Server

- `posthog-node` client in a `*.server.ts`, plus middleware that reads the `X-POSTHOG-*` tracing
  headers and runs `posthog.withContext(...)`. Register it in `root.tsx` `middleware`
  (React Router v8 has middleware on by default). Put it **after** auth middleware, so the
  real user ID wins over header IDs.
- Loaders/actions: `context.get(posthogClientContext)?.capture({ event })`.
- `handleError` in `entry.server.tsx` → `posthog.captureException(error)`.
- Serverless: `await posthog.flush()` before the response ends. Long-running Node:
  `posthog.shutdown()` on exit.

## Identity

- After login: `posthog.identify(user.id, { email: user.email })`. Use the **ID, not the email**
  (the framework guide's email example contradicts PostHog's own React guidance).
- On logout: `posthog.reset()`.

## Ad blockers

- Managed reverse proxy (free on PostHog Cloud): a CNAME subdomain, then `api_host` = that subdomain, and also set `ui_host`.
- Or our own resource route `/ingest/*` → `us.i.posthog.com` (no React Router example in the
  docs. Straightforward to build as a resource route).

## Gotchas

- Events before `init` are dropped. Use `posthog?.capture`.
- CSP: allow `https://*.posthog.com` in `script-src` / `connect-src`, and `worker-src blob: data:`.
- Feature-flag bootstrapping for SSR (no flicker) is on a page not reviewed yet.

## Grmlin plan

- Optional: no `VITE_POSTHOG_PROJECT_TOKEN`, no PostHog.
- Respect a consent/opt-out setting (needed in the EU/BR. Brazil's LGPD applies to `.com.br` users).
