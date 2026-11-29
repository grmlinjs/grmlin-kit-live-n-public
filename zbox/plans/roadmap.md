<!-- Living plan. Update the status column as phases land. Research notes: zbox/sys-*, zbox/notes, zbox/references. The original v1 plan is v1-plan.md, kept as history. Releases (what ships, when, how): releases.md. -->

# Grmlin.js: the plan

> This is the vision and the decisions behind it. For how the code works today, read the
> developer docs, starting at [docs/README.md](../../docs/README.md).

> **The full-stack starter for one-person SaaS.**
> One app, one domain: website, blog, docs and product at `domain.com`. Public pages
> (link-in-bio, business vCard) on `*.domain.com`. Runs as **SPA + functions** (e.g. Netlify) or **SSR**.
> React Router v8 · Tailwind v4 · shadcn/ui · Better Auth · Neon · Polar/Stripe.

**The rule:** every decision makes a solo developer's life easier, faster and better at building a
serious product alone. If a feature doesn't serve that, it doesn't go in.

Decisions locked with the owner (2026-11-22):
- App URL is `/space/<slug>` (`/space` opens your last space).
- The website is built from Mainline (shadcnblocks.com, MIT).
- The UI kit is blocks.so, and later ui.grmlin.org plus a CLI.
- Billing: Polar preferred (merchant of record), Stripe as a base setup.
- Prettier stays.
- The content system is Decap-style but local: edited from the IDE and the browser, never online.
- Everything that comes in gets renamed to Grmlin and credited in `Grmlin-attributions.md`.

Decided since (2026-11-26):
- Grmlin is SaaS-specific: the permanent parts (spaces, auth, billing, website SSR + app SPA,
  Studio, the module system, deploy targets) are the framework in `core/`; everything optional
  is a module. No `vendor/` split.
- `zbox/` is the Grmlin toolbox (starter kits, guides, notes, plans), kept as the owner's.
- Commands are `bun run grm:<thing>` (`core/cli.ts`).
- Deploys happen only on purpose: `grm:deploy` builds locally and uploads (no Netlify builds).

---

## 1. What a solo dev gets on day one

| URL | What | Rendering |
|---|---|---|
| `domain.com/` | Website (Mainline-based): home, pricing, about, FAQ, contact, legal | **static at build, always** |
| `/blog`, `/docs` | Blog + docs (nav tree, TOC, ⌘K search, prev/next) | static at build |
| `/login`, `/signup`, … | Auth (Better Auth) | client UI + `/api/auth/*` |
| `/space/<slug>/*` | The product (app shell, settings, billing) | SPA screens, data from `/api/*` |
| `/api/*` | Auth, billing webhooks, forms, cron, health | server functions |
| `jane.domain.com` | Public page: link-in-bio / business vCard for the app owner **or** app users | server-rendered HTML, no JS, cached |
| `/studio` | **Grmlin Studio**: back office (users, spaces, audit, support…) plus dev-only project pages (modules, credentials, content) | client UI + `/api/admin/*`; project pages dev server only |

## 2. Two runtime modes, one codebase

The main architecture call is to make the **app area API-first**, so the same code runs in both modes.

```
                       ┌──────────── static HTML (both modes) ───────────┐
 website · blog · docs │  prerendered at build → CDN                     │
                       └─────────────────────────────────────────────────┘
 /space/* screens      clientLoader / clientAction ──fetch──▶ /api/*
 /api/*                core/server/api/* handlers  (Request → Response)
                         ├─ mode "spa": deployed as functions (Netlify Functions, …)
                         └─ mode "ssr": mounted as React Router resource routes
 *.domain.com          core host routing → sites module (needs functions or SSR)
```

| | `mode: "spa"` | `mode: "ssr"` |
|---|---|---|
| React Router | `ssr: false` + prerender | `ssr: true` + prerender |
| Hosting | static CDN + functions (Netlify, Cloudflare) | Node server / Docker, Cloudflare Workers |
| `/api/*` | functions | resource routes |
| Cron | Netlify scheduled functions / Cloudflare cron triggers | Node in-process timer / Cloudflare cron triggers; `/api/cron/*` everywhere |
| Best for | cheapest, simplest, most SaaS dashboards | SEO-critical dynamic pages, streaming, server loaders |

- Handlers in `core/server/api/` are plain `(request, ctx) => Response`. Better Auth, Polar and Stripe
  webhooks are already shaped like that. One router file maps paths to handlers, and each mode
  mounts it differently.
- **Consequence for today's code:** the auth/settings forms currently use server `action`s. They
  move to `clientAction` → `/api/*` (or the Better Auth client). Validation stays shared (Zod).
- In SSR mode you can still add server `loader`s where they're worth it. That's opt-in, not the default.

## 3. `grmlin.config.ts`: the one switchboard

One file decides what the app is: `name`, `domain`, `mode`, `target`, `modules` (core areas on or
off, plus one switch per feature module), `integrations` (forms, chat, analytics, error reporting),
`studio`, `apiKeys`, `roles`, `cron`, `content` collections and `billing` plans. Every key is
explained in [04-configuration.md](../../docs/04-configuration.md).

Everything reads this file: `react-router.config.ts`, `app/routes.ts`, the module generator,
the env validator, the public config the browser gets, and Grmlin Studio.

## 4. Grmlin Studio: the back office at `/studio`

Studio started as a dev-only control panel and grew into the back office. It has two halves:

- **Business pages** ship to production behind the platform-admin guard (with two-factor in
  production): Overview, Users, Spaces (tenants), Audit log, API keys, plus pages modules add
  (Support inbox, Sites).
- **Project pages** exist only in the dev server and edit files in the repo: Setup, Modules,
  Credentials (`.env.local`), Content, Site (brand), Database, Cron. They talk to
  `/__grmlin/api/*`, served by the Grmlin Vite plugin (`core/studio/api.ts`), which answers only
  loopback, same-origin requests. Files change on disk, so git sees normal diffs.

Details: [12-studio.md](../../docs/12-studio.md).

## 5. Website (static) + growth kit

- **Mainline → Grmlin website:** navbar, hero, logos, features, testimonials, pricing,
  pricing-table, FAQ, about, contact, footer, legal (MDX). Next bits swapped for React Router and plain `<img>`.
- **Forms:** a `<ContactForm>` component posting to **Formspree** (works on a fully static site),
  with a server fallback to `/api/forms` + Resend when functions exist.
- **Chat & contact:** `<WhatsAppButton>` (wa.me link, floating), **Tawk.to** widget. Both load only when configured.
- **SEO:** per-route `meta` helper (title, description, canonical, OG/Twitter), JSON-LD helpers
  (Organization, Article, FAQ, Product, Breadcrumb), `sitemap.xml`, `robots.txt`, OG image
  generation at build.
- **Analytics:** one `<Analytics>` component with providers: **Umami** (self-host or cloud),
  Plausible, PostHog, GA4. They run client-side, so they work on static pages, with a consent banner option.
- **Monitoring:** Sentry (optional).

## 6. Content system: Decap-style, local-first

- Collections are defined in `grmlin.config.ts`, the same idea as Decap's `config.yml`:
  ```ts
  content: {
    blog:  { folder: "content/blog",  fields: { title: "string", date: "date", image: "image", tags: "list", draft: "boolean" } },
    docs:  { folder: "content/docs",  fields: { title: "string", description: "text", icon: "icon", order: "number" } },
    legal: { folder: "content/legal", fields: { title: "string", updated: "date" } },
    // devs add their own: changelog, testimonials (yaml/json), team, …
  }
  ```
- Files are MDX (or `.md`, `.yml`, `.json`) with YAML frontmatter, validated by Zod schemas
  generated from the field definitions. A bad post fails the build with a clear message.
- **Editing happens in two places, on the same files:** the IDE, or Grmlin Studio → Content. Studio
  writes through the dev server, much like Decap's `local_backend` but built in. There's no OAuth, no
  hosted admin and no Netlify dependency.
- MDX components (Callout, Tabs, Steps, CodeGroup, Card, FileTree, PmInstall, …) get an "insert"
  menu in the Studio editor, and the editor keeps JSX blocks intact rather than rewriting them.
- At build, the loader produces the nav tree, prev/next, TOC and a **minisearch** index.

## 7. Sites: public pages on subdomains

Not a link-in-bio product. It's a **feature any Grmlin app gets**: the app owner and/or each app
user can have a public page at `name.domain.com`.

- Page types: **link-in-bio** (links, socials), **business vCard** (contact details, "Save
  contact" `.vcf` download, QR code, map, hours) and **profile** (about, services, testimonials).
- Littlebix carries over: `sites` + `domains` + reserved slugs (**one** list, shared by DB and
  router), jsonb `content`/`design`, templates + font pairings + palettes, a live preview editor in
  `/app`, a slug-availability check, and JS-free HTML with a strict CSP and edge caching.
- Host resolution happens in one function, `core/server/hosts.server.ts`, called by each target's entry
  (Netlify edge rewrite, Node `server.ts`, Workers `fetch`). Auth cookies stay host-only on `domain.com`.
- Custom domains (`jane.com`) come later via Cloudflare for SaaS, or Netlify domain aliases.

## 8. Billing: Polar first, Stripe ready

- `core/server/billing/` holds a small provider interface: `checkout(plan)`, `portal()` and `handleWebhook()`,
  which updates a `subscriptions` table.
- **Polar is the default** (merchant of record: they handle global sales tax/VAT, invoicing and
  compliance, so there's no tax/accounting overhead for a solo founder). **Stripe** is a base adapter.
- Both have official Better Auth plugins (`@polar-sh/better-auth`, `@better-auth/stripe`). Use them
  where they fit, so customers stay linked to users automatically.
- Plans live in config. `/space/<slug>/billing` shows the current plan and upgrade/manage buttons, and a
  `requirePlan()` guard gates features.

## 9. Folder structure

The current layout, with every folder explained, is in [03-project-layout.md](../../docs/03-project-layout.md).
In short: pages in `app/` (React Router needs them there), features as folders in `app/modules/`,
the framework in `core/` (server-only code in `core/server/`), the UI kit in `packages/ui/`,
the database in `neon/`, per-target entry points in `deploy/`, MDX in `content/`.

## 10. Roadmap

| # | Phase | Delivers |
|---|---|---|
| 0 | Foundation ✅ | RR v8, shadcn, Better Auth, Neon/Drizzle, Resend, app shell, one dialog |
| 1 | **Core shape** ✅ | `grmlin.config.ts`; API-first `core/server/api` router; SPA + SSR modes; Netlify (SPA+functions) and Node targets; auth/settings moved to client actions; env stays lazy (each module adds its own vars as it lands); `/marketing` → `/` website group; `/dashboard` → `/app` |
| 2 | **Website** ✅ | Mainline → Grmlin website blocks; Formspree form; WhatsApp + Tawk; SEO kit; analytics (Umami first) |
| 3 | **Content** ✅ | collections + frontmatter + Zod; blog/docs/legal loaders; docs layout + search + MDX components |
| 4 | **Studio** ✅ | `/studio`: modules, credentials, site settings, content editor |
| 4b | **Tenancy & three logins** ✅ | Workspaces, roles, invitations, client portal, Studio business pages, impersonation, dev login |
| 5 | **Billing** ✅ | Polar (default) + Stripe adapters, plans, `/space/<slug>/billing`, webhooks |
| 6 | **Sites** ✅ | subdomain pages: link-in-bio, vCard, profile; editor + templates |
| 7 | **More targets** ✅ | Cloudflare Workers (spa + ssr); Sentry (server over fetch, browser lazy SDK); cron on every target + Studio → Cron |
| 8 | **Modules** ✅ | Features as folders in `app/modules` (folder = URL, generated registries, boundary checks); roles and permissions from config; `spaceDb`; audit log; two-factor; API keys and OpenAPI; team, billing, sites, support, uploads, blog and docs as modules; `grmlin/` → `core/`, UI kit → `packages/ui` ([modules.md](../../docs/modules.md)) |
| 9 | **Hardening** ✅ | Full code review: trusted client IP, two-factor per session, idempotent and ordered webhooks, API keys tied to their creator with rate limits, atomic writes, open-redirect fix, module-off keeps tables, body schemas in OpenAPI |
| 10 | **Security & deploy prep** ✅ | Closed sign-ups through invites, fresh sessions, Host-header trust, public rate limits, audit retention, `db:deploy` for production, Node 24 everywhere |
| 11 | **Billing gaps** ✅ | No second checkout for a live or overdue plan, portal without a customer says so, unknown products retried, paused/resumed, webhook tests |
| 12 | **Redesign** ✅ | Medusa-style look in the central theme (`app/app.css`, `packages/ui`); shared page blocks (Section, StatusBadge, PageHeader, DetailColumns, SearchField, Pager); every Studio and space page rebuilt; loading bar; tripled demo data |
| 13 | **CLI & toolbox** ✅ | `grm:*` commands (`setup`, `doctor`, `admin`, `make`, `check`, `deploy`, `db:*`); `zbox/` in compartments |
| 14 | **What devs expect** ✅ | ⌘K search on the website, ⌘K jump menu in the app, a real portal home, `grm:make --portal`, cookie consent (GA4, Tawk), slimmer sites list, images shrunk before upload, 1000 people per space |
| next | **First real deploy** | Netlify site, Neon production branch, `.env.production`, `grm:doctor --production`, `grm:deploy:env`, `grm:deploy --prod`; one Polar sandbox payment; Resend domain; a storage bucket ([14-deployment.md](../../docs/14-deployment.md)) |
| next | **Website** | Real content, images and share image (owner instructs) |
| later | **Grmlin UI** | `zbox/sys-design/ui-kit/grmlin-ui` (basecn, MIT) adjusted to Grmlin, its own project at ui.grmlin.org |
| ✅ | **Workspace & toolbox** | Root is a workspace: `grmlin/` (the app, this repo), `zbox/` (guides, `zbox-map.md`), tools pulled beside them with `grm:tool pull` (own git, ignored). Guides (`README.md` + `AGENTS.md`) instead of installer code. Rules in root `AGENTS.md` |
| later | **Native tools** | Grmlin modules built from the ideas of the MIT tools (uptime page, simple analytics, CRM): same database, login and spaces |
| later | **Sites: grmlin.org, grmlinjs.grmlin.org, ui.grmlin.org** | Main site for the free projects; the app demo + download; the UI kit |
| later | **Custom domains for Sites** | `jane.com` for a site: a `domain` on the site, DNS check, host lookup in `hosts.server.ts`; certificates via Netlify domain aliases (few) or Cloudflare for SaaS (many) |
| later | **Guest helpdesk module** | Guests write to the space from the portal (today `support` is space ↔ you) |
| later | **Mobile** | Capacitor and Expo starters in `zbox/sys-mobile/` |
| later | **More commands** | `grm:make --table`, `grm:plans` (create Polar/Stripe products from config), `grm:deploy` for Cloudflare and Docker |

## 11. Known trade-offs (said out loud)

- **SPA mode + `*.domain.com` still needs functions** for the public pages. Those are one Netlify
  function plus an edge rewrite. Pure-static hosting can't do subdomain pages.
- **API-first app screens** mean a loading state on first app load (no server-rendered
  dashboard HTML). That's fine for a private app, and it's what most SaaS dashboards do.
- **Studio's project pages write to your repo.** They exist only in the dev server and answer
  only localhost. The business pages are what ships, behind platform admin + two-factor.
