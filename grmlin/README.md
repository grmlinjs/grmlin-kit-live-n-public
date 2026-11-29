# Grmlin.js

**The full-stack starter for one-person SaaS.** One app, one domain: a static website and blog,
plus your product at `/space/<slug>` behind self-hosted auth, on Postgres (Neon). React Router v8,
with no extra framework on top.

Runs as an **SPA + functions** (Netlify, the default, or Cloudflare) or with **SSR** (Node/Docker or a
Cloudflare Worker). Switch with one line in `grmlin.config.ts`.

- **Website:** static HTML at build time, with MDX blog, `meta` tags, `sitemap.xml` and `robots.txt`.
- **Auth:** [Better Auth](https://better-auth.com), self-hosted. Users and sessions live in your own database.
  Includes email/password with verification, password reset, GitHub/Google OAuth,
  session management and account settings.
- **Database:** Lakebase Postgres on [Neon](https://neon.com) with Drizzle ORM, migrations and
  a branch-per-feature workflow.
- **UI:** Tailwind v4 and every shadcn/ui component. A responsive app shell with a collapsible
  icon-rail sidebar, which becomes a full-screen dialog on mobile. One shared dialog pattern.

## Quick start

```bash
bun install
neon link && neon checkout dev --create   # a Neon dev branch → DATABASE_URL in .env.local
bun run grm:setup                             # env, auth secret, migrations, demo data
bun run dev                               # http://localhost:5173 → website /, docs /docs, app /space, Studio /studio
```

No Neon CLI? `bun run grm:setup` asks you to paste a connection string instead. It's safe to run again
whenever: each step only does what's missing. Then sign in with the dev buttons on `/login`
(owner), `/studio/login` (admin) or `/portal/grmlin/login` (client).

**Demo data.** Setup fills the dev database with **Grmlin Inc**, a small company making a
product called **Whatever**: a team, guests, a Pro plan, published sites
(`http://whatever.localhost:5173`) and five other customers for Studio. "Whatever" is the
placeholder for *your* product. Re-run it any time with `bun run grm:db:seed`. Its images are in
`public/seed/` (resized WebP copies); delete that folder and `grmcore/server/dev/demo-data.server.ts`
when you no longer need the demo.

Without `RESEND_API_KEY`, emails (verification, password reset) are printed to the terminal
running `bun run dev`.

## Scripts

| Script | What it does |
|---|---|
| `bun run grm` | List every Grmlin command |
| `bun run grm:setup` | From a fresh clone to a running app: env, auth secret, migrations, demo data (safe to re-run) |
| `bun run grm:doctor` | Check settings, database, providers and modules, and say what's missing |
| `bun run grm:admin <email>` | Give an email Studio access |
| `bun run grm:make <id>` | Scaffold a new module in `app/modules/<id>` |
| `bun run grm:deploy` | Check, build locally and upload a Netlify preview (`--prod` for live) |
| `bun run grm:deploy:env` | Send `.env.production` to the Netlify site |
| `bun run dev` | Dev server with HMR on :5173 |
| `bun run build` | Production build for the configured mode and target |
| `bun run start` | Serve the production build (Node target) |
| `bun run typecheck` | Generate route types + `tsc` |
| `bun run grm:modules` | Regenerate the module registries (the dev server does it for you) |
| `bun run grm:check` | Module rules, types and unit tests (what CI runs) |
| `bun run test` / `test:watch` | Unit tests (Vitest) |
| `bun run test:e2e` | Browser tests (Playwright) on :5190 |
| `bun run format` | Prettier on `.ts`/`.tsx` files |
| `bun run grm:db:generate --name=<x>` | SQL migration from schema changes |
| `bun run grm:db:migrate` | Apply migrations to the checked-out Neon branch |
| `npm run grm:db:deploy` | Apply migrations in production (release step; works in the Docker image) |
| `bun run grm:db:seed` | Demo data (dev databases only) |
| `bun run grm:db:check` | Check the migrations are consistent |
| `bun run grm:db:browse` | Browse the database |
| `bun run grm:secret` | Print a fresh `BETTER_AUTH_SECRET` |

## Project layout

```
grmlin.config.ts             the switchboard: mode (spa/ssr), target, modules, roles
content/                     blog, docs and legal pages (MDX + frontmatter), served at /blog, /docs, /privacy…
app/                         the React Router app
├─ modules/<id>/             your features: team, billing, sites, blog, docs, uploads… (folder = URL)
├─ routes.ts                 every URL, grouped by area, switched by grmlin.config
├─ routes/
│  ├─ website/               public, prerendered (home, pricing, legal pages)
│  ├─ auth/                  login, signup, two-factor, password reset, verify email
│  ├─ space/                 the frame at /space/<slug> (modules add the pages)
│  ├─ account/               /account: profile, security, your spaces
│  ├─ portal/                /portal/<slug> for a space's guests
│  ├─ studio/                Grmlin Studio at /studio (the back office)
│  ├─ api/                   SSR mount for /api (mode "ssr")
│  └─ seo/                   robots.txt, sitemap.xml
├─ features/<area>/          components and client code for the core areas
└─ components/{blocks,shell,growth,shared}/
grmcore/                        the framework: config, module loader, Vite plugin, build, content, Studio tools
└─ server/                   server-only: env, auth, spaces/roles, billing, email, cron, audit, API keys, /api router
packages/ui/                 the UI kit: shadcn components, dialogs, theme (imports nothing from the app)
neon/                        database: Drizzle client, schema, migrations (see neon/README.md)
deploy/                      per-target entries: netlify/, cloudflare/ (Workers), node/ (SSR server)
```

**Developer docs: https://docs.grmlin.org.** They explain every part of the code in plain words:
overview, setup, layout, config, modules, auth, spaces and roles, API, database, billing, Studio,
email/cron/storage, deployment, testing, website and content. [docs/README.md](docs/README.md) is
the directory (and tells your AI where the markdown versions are). The project rules are in
[AGENTS.md](AGENTS.md).

## Testing

```bash
bun run grm:check  # module boundaries (docs.grmlin.org/modules)
bun run typecheck      # types
bun run test           # unit tests (Vitest, tests/unit): no database, no network
bun run test:e2e       # browser smoke tests (Playwright, tests/e2e) on :5190, using your dev database
```

For e2e, run `bunx playwright install chromium` once, or point `CHROMIUM_PATH` at a system
Chromium. CI (`.github/workflows/ci.yml`) runs the module check, typecheck, unit tests and a production build.

## Deploying

**Netlify (mode `"spa"`, default).** Connect the repo; `netlify.toml` has the build. Set
`APP_URL`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY` and `EMAIL_FROM` in the site's
environment, and run `npm run grm:db:deploy` against production before each deploy.

**Cloudflare Workers (target `"cloudflare"`, mode `"spa"` or `"ssr"`).** Edit `wrangler.jsonc`, add
secrets with `bunx wrangler secret put <NAME>`, then `bun run build && bunx wrangler deploy`.

**Node / Docker (mode `"ssr"`, target `"node"`).** `bun run build && bun run start` (runs
`build/node/server.mjs`), or the included `Dockerfile`. Same env vars. Run migrations as a release step.

**Cron jobs** (`grmlin.config.ts → cron`) run on every target: Netlify scheduled functions,
Cloudflare cron triggers, or a timer in the Node server. **Errors** go to Sentry once
`SENTRY_DSN` / `PUBLIC_SENTRY_DSN` are set.

**Sites on subdomains** need wildcard DNS and TLS for `*.yourdomain.com` (see the Sites docs page).

## License

The code is MIT. See [LICENSE](LICENSE).

The Grmlin name, logos and mascot (`public/logo*`, `public/og-image.png`, `app/assets/logo*`) are
the demo's branding, not part of the MIT licence. Build with them, then replace them with your own
before you go live: your name and domain in `grmlin.config.ts`, your details in
`app/config/site.ts`, your logos and share image in `public/` and `app/assets/`. See
[TRADEMARKS.md](https://github.com/grmlinjs/grmlin-kit-live-n-public/blob/main/TRADEMARKS.md).
