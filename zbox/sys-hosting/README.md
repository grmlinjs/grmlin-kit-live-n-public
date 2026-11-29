# sys-hosting

Where the Grmlin app runs, one folder per host: `netlify/` (the default: `bun run grm:deploy`),
`vercel/`, `cloudflare/`, `docker/` (the `node` target: Fly, Render, Railway, your own server).
Put each host's setup steps, limits and gotchas in its folder. Services the app talks to (database,
payments, email, storage, monitoring) are in `../sys-application/`; servers for your business tools
are in `../sys-business/business-os-servers/`.

The research notes below came first. Each file is a review of the
official docs, plus what Grmlin would need to change. Nothing here is implemented yet.

| Doc | Topic |
|---|---|
| [cloudflare-workers.md](cloudflare/cloudflare-workers.md) | Deploy target: Workers (SSR at the edge) |
| [netlify.md](netlify/netlify.md) | Deploy target: Netlify Functions |
| [sentry.md](../sys-application/monitoring/sentry/sentry.md) | Error tracking, tracing, source maps |
| [posthog.md](../sys-application/analytics/posthog/posthog.md) | Product analytics, feature flags |
| [decap-cms.md](../sys-application/content/decap-cms/decap-cms.md) | Git-based CMS for the blog/marketing content |
| [env-lessons-from-cal.md](../notes/env-lessons-from-cal.md) | Env/config patterns to take (and avoid) from Cal.diy |

## Cross-cutting findings

1. **Env must come through one seam.** Node reads `process.env`; Workers pass bindings in the
   request context. Grmlin's `env()` already centralises reads, so it only needs a per-runtime initialiser.
2. **The DB driver depends on the runtime.** `pg` Pool on Node and Netlify; Neon serverless driver or
   Hyperdrive on Workers. Drizzle hides the difference from call sites.
3. **SPA mode (`ssr: false`) conflicts with self-hosted auth.** Better Auth, loaders and actions
   need a server. Cloudflare's plugin doesn't support SPA mode at all.
4. **Every integration must be optional.** If a variable is missing, that feature is off, and the
   template still builds and runs.
5. **Decap needs YAML frontmatter.** Our `export const meta` MDX posts would have to change.
