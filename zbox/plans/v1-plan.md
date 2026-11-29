# Grmlin.js: what it is (v1 plan)

> **The full-stack starter for one-person SaaS.**
> One app, one domain: website, blog, docs and product at `domain.com`. Public pages
> (link-in-bio, business vCard) on `*.domain.com`. Runs as **SPA + functions** (e.g. Netlify) or **SSR**.
> React Router v8 · Tailwind v4 · shadcn/ui · Better Auth · Neon · Polar/Stripe.

**The rule:** every decision makes a solo developer's life easier, faster and better at building a
serious product alone. If a feature doesn't serve that, it doesn't go in.

Decisions locked with the owner (2026-11-22):
- App URL is `/app`.
- The website is built from Mainline (shadcnblocks.com, MIT).
- The UI kit is blocks.so, and later ui.grmlin.org plus a CLI.
- Billing: Polar preferred (merchant of record), Stripe as a base setup.
- Prettier stays.
- The content system is Decap-style but local: edited from the IDE and the browser, never online.
- Everything that comes in gets renamed to Grmlin and credited in `Grmlin-attributions.md`.

---

## 1. What a solo dev gets on day one

| URL | What | Rendering |
|---|---|---|
| `domain.com/` | Website (Mainline-based): home, pricing, about, FAQ, contact, legal | **static at build, always** |
| `/blog`, `/docs` | Blog + docs (nav tree, TOC, ⌘K search, prev/next) | static at build |
| `/login`, `/signup`, … | Auth (Better Auth) | client UI + `/api/auth/*` |
| `/app/*` | The product (app shell, settings, billing) | SPA screens, data from `/api/*` |
| `/api/*` | Auth, billing webhooks, forms, cron, health | server functions |
| `jane.domain.com` | Public page: link-in-bio / business vCard for the app owner **or** app users | server-rendered HTML, no JS, cached |
| `localhost/__grmlin` | **Grmlin Studio**: settings, modules, credentials, content (dev only) | dev server only |

## 2. Two runtime modes, one codebase

The main architecture call is to make the **app area API-first**, so the same code runs in both modes.

```
                       ┌──────────── static HTML (both modes) ───────────┐
 website · blog · docs │  prerendered at build → CDN                     │
                       └─────────────────────────────────────────────────┘
 /app/* screens        clientLoader / clientAction ──fetch──▶ /api/*
 /api/*                server/api/* handlers  (Request → Response)
                         ├─ mode "spa": deployed as functions (Netlify Functions, …)
                         └─ mode "ssr": mounted as React Router resource routes
 *.domain.com          server/sites renderer (needs functions or SSR)
```

| | `mode: "spa"` | `mode: "ssr"` |
|---|---|---|
| React Router | `ssr: false` + prerender | `ssr: true` + prerender |
| Hosting | static CDN + functions (Netlify first) | Node server / Docker, Cloudflare Workers, Netlify SSR |
| `/api/*` | functions | resource routes |
| Cron | Netlify scheduled functions | `/api/cron/*` + platform scheduler |
| Best for | cheapest, simplest, most SaaS dashboards | SEO-critical dynamic pages, streaming, server loaders |

- Handlers in `server/api/` are plain `(request, ctx) => Response`. Better Auth, Polar and Stripe
  webhooks are already shaped like that. One router file maps paths to handlers, and each mode
  mounts it differently.
- **Consequence for today's code:** the auth/settings forms currently use server `action`s. They
  move to `clientAction` → `/api/*` (or the Better Auth client). Validation stays shared (Zod).
- In SSR mode you can still add server `loader`s where they're worth it. That's opt-in, not the default.

## 3. `grmlin.config.ts`: the one switchboard

```ts
export default defineGrmlin({
  name: "Acme",
  domain: "acme.com",
  mode: "spa",                    // "spa" | "ssr"
  target: "netlify",              // "netlify" | "node" | "cloudflare"
  modules: {
    website: true, blog: true, docs: true,
    app: true,                    // auth + /app
    sites: true,                  // *.domain.com public pages
    billing: { provider: "polar" },          // "polar" | "stripe" | false
    forms: { provider: "formspree" },        // contact forms on the static site
    chat: { tawk: "auto", whatsapp: "auto" },// on when IDs/number are set
    analytics: ["umami"],         // "umami" | "plausible" | "posthog" | "ga4" | …
    monitoring: { sentry: "auto" },
  },
  content: { /* collections: Decap-style schema, §6 */ },
})
```

Everything reads this file: `react-router.config.ts`, `vite.config.ts`, `routes.ts`, the env
validator (only enabled modules require their env vars), and Grmlin Studio.

## 4. Grmlin Studio: the local control panel (dev only)

A browser UI for the codebase. It exists only under `react-router dev`, is never built or deployed,
and lives at `/__grmlin`.

| Tab | Does |
|---|---|
| **Overview** | Mode/target, health checks (DB reachable, email key valid, domain verified), next steps |
| **Modules** | Toggle modules on/off → writes `grmlin.config.ts` |
| **Credentials** | Per-module forms for keys (Neon, Resend, Polar, Stripe, Formspree, Tawk, Umami…) → writes `.env.local`, with masking, "test connection" and links to where to get each key |
| **Content** | The Decap-style editor (§6): collections, frontmatter forms, MDX editor with preview, media upload to `public/` |
| **Site** | Brand name, logo, colours/theme (tweakcn-style tokens) → `config/site.ts` + CSS |
| **Database** | Branch (via `neon` CLI), migrate status, link to Drizzle Studio |

How it works: a small **Vite dev-server plugin** exposes `/__grmlin/api/*`, which reads and writes files in
the repo (config, env, content). The UI is a React app in `studio/`, built with Grmlin's own components.
It binds to localhost only, so files change on disk and git sees normal diffs. The IDE and the
browser edit the same files.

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
- Host resolution happens in one function, `server/hosts.ts`, called by each target's entry
  (Netlify edge rewrite, Node `server.ts`, Workers `fetch`). Auth cookies stay host-only on `domain.com`.
- Custom domains (`jane.com`) come later via Cloudflare for SaaS, or Netlify domain aliases.

## 8. Billing: Polar first, Stripe ready

- `server/billing/` holds a small provider interface: `checkout(plan)`, `portal()` and `handleWebhook()`,
  which updates a `subscriptions` table.
- **Polar is the default** (merchant of record: they handle global sales tax/VAT, invoicing and
  compliance, so there's no tax/accounting overhead for a solo founder). **Stripe** is a base adapter.
- Both have official Better Auth plugins (`@polar-sh/better-auth`, `@better-auth/stripe`). Use them
  where they fit, so customers stay linked to users automatically.
- Plans live in config. `/app/billing` shows the current plan and upgrade/manage buttons, and a
  `requirePlan()` guard gates features.

## 9. Folder structure

```
grmlin.config.ts            the switchboard
Grmlin-attributions.md      credits
content/                    blog · docs · legal · (your collections)
app/                        the React Router app (website, docs, auth, app screens)
├─ routes.ts                route groups, driven by grmlin.config
├─ routes/{website,blog,docs,auth,app,sites,api,seo}/
├─ features/<feature>/      UI + schemas per product area
└─ components/{ui,blocks,docs,mdx,shell,shared,growth}/   growth = forms, chat, analytics, SEO
server/                     env · auth · api router · billing · email · hosts · sites · content · crypto
neon/                       schema · migrations · db client
studio/                     Grmlin Studio UI + Vite dev plugin (dev only)
deploy/{netlify,node,cloudflare}/
docs/                       (served as /docs from content/docs; Grmlin documents itself)
```

## 10. Roadmap

| # | Phase | Delivers |
|---|---|---|
| 0 | Foundation ✅ | RR v8, shadcn, Better Auth, Neon/Drizzle, Resend, app shell, one dialog |
| 1 | **Core shape** | `grmlin.config.ts`; API-first `server/api` router; SPA + SSR modes; Netlify (SPA+functions) and Node targets; auth/settings moved to client actions; env per module; `/marketing` → `/` website group; `/dashboard` → `/app` |
| 2 | **Website** | Mainline → Grmlin website blocks; Formspree form; WhatsApp + Tawk; SEO kit; analytics (Umami first) |
| 3 | **Content** | collections + frontmatter + Zod; blog/docs/legal loaders; docs layout + search + MDX components |
| 4 | **Studio** | `/__grmlin`: modules, credentials, site settings, content editor |
| 5 | **Billing** | Polar (default) + Stripe adapters, plans, `/app/billing`, webhooks |
| 6 | **Sites** | subdomain pages: link-in-bio, vCard, profile; editor + templates |
| 7 | **More targets** | Cloudflare Workers; Sentry; cron examples |
| later | ui.grmlin.org + CLI | the blocks.so-based UI kit as a public registry |

## 11. Known trade-offs (said out loud)

- **SPA mode + `*.domain.com` still needs functions** for the public pages. Those are one Netlify
  function plus an edge rewrite. Pure-static hosting can't do subdomain pages.
- **API-first app screens** mean a loading state on first app load (no server-rendered
  dashboard HTML). That's fine for a private app, and it's what most SaaS dashboards do.
- **Studio writes to your repo.** It's dev-only and localhost-only by design, and nothing in it ships to production.
