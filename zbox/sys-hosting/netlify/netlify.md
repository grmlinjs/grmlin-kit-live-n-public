# Netlify: deploy target

Source: https://docs.netlify.com/build/frameworks/framework-setup-guides/react-router/
(plus the functions and edge-limits pages). Reviewed 2026-11-22.

## Fit for Grmlin.js

| Concern | Status |
|---|---|
| SSR | Default target is **Serverless Functions (Node)**. `pg`, `process.env` and Better Auth fit ✅ |
| Edge (Deno) | Opt-in `netlifyReactRouter({ edge: true })`. 50 ms CPU per request, `pg` unverified. **Don't use it for a DB-backed app** |
| Prerender | Not covered by the guide. Netlify notes prerendering doesn't apply to edge-served paths. **Verify with a test deploy** |
| SPA mode | Not covered by the guide |
| Middleware | Supported (plugin v2+). `netlifyRouterContext` exposes geo etc. |
| Local dev | `@netlify/vite-plugin` emulates Netlify inside `react-router dev`, with no CLI needed |

## Setup (per the docs)

```bash
bun add @netlify/vite-plugin-react-router
bun add -d @netlify/vite-plugin   # optional: local emulation
```

```ts
// vite.config.ts
import netlifyReactRouter from "@netlify/vite-plugin-react-router";
import netlify from "@netlify/vite-plugin";
// plugins: [reactRouter(), netlifyReactRouter(), netlify()]
```

- Build command: `react-router build`. Publish directory: `build/client`.
- No entry changes for serverless. Edge needs `app/entry.server.tsx` →
  `export { default } from 'virtual:netlify-server-entry'`.

## Limits that matter

| | Serverless default |
|---|---|
| Region | `cmh` (US East). Set it per site in the UI. **Pick the region nearest your Neon DB** |
| Sync timeout | 60 s (fixed) |
| Payload | 6 MB buffered, 20 MB streamed |
| Node | Follows the build's Node version, falling back to 24 (`AWS_LAMBDA_JS_RUNTIME`) |

## What Grmlin would need to change

- Almost nothing: Netlify Functions are Node. The module-level `pg.Pool` survives warm
  invocations, but it should be small (`max: 1–3`) because each function instance has its own pool.
  Always use Neon's **pooled** URL.
- Sentry can't use `NODE_OPTIONS --import` on Netlify. Import `instrument.server` at the top of
  `entry.server.tsx` instead (see sentry.md).
