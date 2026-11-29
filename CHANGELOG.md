# Changelog

Every release of Grmlin, newest first. Versions follow [semantic versioning](https://semver.org):
while Grmlin is **0.x**, a new minor version (0.2.0) may change things you rely on, and its notes
say what to do.

## 0.1.1: code MIT, brand not (2026-11-29)

**Licence and brand**

- New `TRADEMARKS.md`. The code stays MIT; the Grmlin name, logos, mascot and the look of
  grmlin.org are not part of the licence. Build with them, then replace them with your own before
  you ship. `grmlin/README.md` lists the files to swap.
- The websites (the docs site and grmlin.org's free library) are no longer in the repo. The docs
  are at [docs.grmlin.org](https://docs.grmlin.org).

**Grmlin.js**

- Canonical tags, structured data and `sitemap.xml` now use the address each page answers at,
  with a trailing slash (`/pricing/`), instead of one the host redirects (`withTrailingSlash()` in
  `app/lib/seo-url.ts`).
- `grm:deploy` builds with `.env` + `.env.production` all the way through, so `PROXY_*` settings
  reach `_redirects` and `robots.txt`.

**UI kits**

- Canonical tags with the trailing slash, and every "The code" link points at this repo.
- Grmlin React Native's `CONTRIBUTING.md`, `SECURITY.md` and code of conduct point at this repo
  instead of the original project's.

## 0.1.0: the first public preview (2026-11-29)

Everything in one repo, free and MIT licensed.

**Grmlin.js** (`grmlin/`), the full-stack SaaS starter kit:

- One app on one domain: static website, blog, docs and legal pages from MDX; the product at
  `/space/<slug>`; a customer portal at `/portal/<slug>`; public pages on subdomains.
- Runs as a static site plus functions (Netlify, Cloudflare) or with server rendering (Node,
  Docker, Cloudflare Workers), switched in `grmlin.config.ts`.
- Sign-in with Better Auth: email and password, magic links, GitHub and Google, two-factor,
  password reset and email verification.
- Spaces (multi-tenancy) with roles, team invites and guests.
- Subscription billing per space with Stripe, Paddle or Polar, including lifetime plans, set up
  with `grm:billing sync`.
- Grmlin Studio, the back office: users, tenants, support, audit log, API keys, "log in as".
- Nine modules (team, billing, sites, support, waitlist, uploads, blog, changelog, docs), and
  `grm:make` / `grm:scrap` to add and remove your own.
- Neon Postgres with Drizzle ORM, email through Resend, cron jobs, S3-compatible uploads, Sentry.
- SEO built in: meta tags, structured data, sitemap, robots.txt, RSS.
- `grm:*` commands for setup, checks, deploys and the database.

**React Native app templates** (`grmlin-mobiles/`): 8 finished apps (food delivery, e-commerce,
fitness, banking, travel, meditation, e-learning, AI chat) and 3 blank starters, for Expo SDK 58,
plus feedback sounds for haptics (`grmlin-mobiles/haptics/`).

**UI kits:** Grmlin UI (`grmlin-ui/`, web) and Grmlin React Native (`grmlin-ui-rn/`, phones).

**Sites:** the developer docs (`grmlin-docs/`) and the free library and guides (`grmlin-free/`).
