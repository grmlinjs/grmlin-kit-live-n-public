# Cloudflare Workers: deploy target

Source: https://developers.cloudflare.com/workers/framework-guides/web-apps/react-router/
(plus the Workers Vite plugin pages). Reviewed 2026-11-22.

> Items marked **unverified** came from inference, not the docs. Check them before building.

## Fit for Grmlin.js

| Concern | Status |
|---|---|
| React Router version | Guide targets **v8**, and Grmlin is on 8.5.1 ✅ |
| SSR (`ssr: true`) | Supported. The server build runs inside the Worker `fetch` |
| Prerendered marketing pages | Supported on v8. They come out as static assets in `build/client` |
| SPA mode (`ssr: false`) | ❌ **Not supported** with the Cloudflare Vite plugin |
| `process.env` / `process.loadEnvFile` | ⚠️ Bindings arrive as `env` in `fetch`, and reach loaders via `context.cloudflare.env`. `process.env` only works with `nodejs_compat` (**unverified**) |
| `pg` (TCP to Neon) | ⚠️ **Unverified.** Options: `pg` over `nodejs_compat` sockets, Cloudflare Hyperdrive, or Neon's serverless driver (`@neondatabase/serverless`, HTTP/WebSocket) |
| Better Auth | Should work (Web Crypto). **Unverified** on Workers |

## Setup (per the docs)

```bash
bun add -d @cloudflare/vite-plugin wrangler @cloudflare/workers-types
```

`vite.config.ts`: add `cloudflare({ viteEnvironment: { name: "ssr" } })` (the Sentry Cloudflare
docs give this order: `cloudflare(...)`, then `reactRouter()`).

`wrangler.jsonc` (the generated defaults for React Router):

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "grmlin",
  "compatibility_date": "2026-11-22",
  "compatibility_flags": ["nodejs_compat"],
  "main": "./workers/app.ts",
  "observability": { "enabled": true },
  "upload_source_maps": true
}
```

`workers/app.ts`:

```ts
import { createRequestHandler } from "react-router";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE
);

export default {
  async fetch(request, env, ctx) {
    return requestHandler(request, { cloudflare: { env, ctx } });
  },
} satisfies ExportedHandler<CloudflareEnvironment>;
```

- Scripts: `"deploy": "react-router build && wrangler deploy"`. `vite build` writes the final
  `wrangler.json` into the build output.
- Local secrets go in `.dev.vars`. Git-ignore `.wrangler` and `.dev.vars*`.
- Running `wrangler deploy` with no config auto-detects React Router and generates one.
- `public/_headers` and `public/_redirects` are honoured.

## What Grmlin would need to change

1. **Env access through one seam.** `server/env.server.ts` reads `process.env` today. To make it
   runtime-agnostic, initialise env from the request context (`context.cloudflare.env`) on
   Workers, and from `process.env` on Node. `env()` stays the only accessor.
2. **Database driver per runtime.** `neon/db.server.ts` would choose `pg` (Node) or
   `@neondatabase/serverless` / Hyperdrive (Workers). Drizzle supports both, so call sites don't change.
3. **No `fs` at runtime.** We already only use `fs` in `react-router.config.ts` (build time) ✅.
4. **A pool per request.** On Workers, don't keep a module-level `pg.Pool` across requests.
   Create the client per request, or use Hyperdrive.
