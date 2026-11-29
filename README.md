<p align="center">
  <a href="https://grmlin.org">
    <img src="grmlin/public/og-image.png" alt="Grmlin: the free, open-source full-stack starter kit for one-person SaaS. Website, auth, spaces, billing, API and a back office in one codebase." width="100%" />
  </a>
</p>

<h1 align="center">Grmlin: free SaaS starter kit, React Native app templates and UI kits</h1>

<p align="center">
  <strong>Build a real SaaS alone.</strong> A free, open-source (MIT) SaaS boilerplate on React Router and Bun,
  11 React Native app templates for Expo, and two shadcn/ui-style UI kits. One repo, all of it.
</p>

<p align="center">
  <a href="https://grmlin.org">Website</a> ·
  <a href="https://docs.grmlin.org">Docs</a> ·
  <a href="https://grmlin.org/free-starter-kits">Free starter kits</a> ·
  <a href="https://ui.grmlin.org">Grmlin UI</a> ·
  <a href="https://react-native.grmlin.org">Grmlin React Native</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-22c55e" /></a>
  <img alt="Version 0.1.1, public preview" src="https://img.shields.io/badge/version-0.1.1%20preview-22c55e" />
  <img alt="Bun" src="https://img.shields.io/badge/Bun-1.4-000000?logo=bun" />
  <img alt="React Router 8" src="https://img.shields.io/badge/React%20Router-8-CA4245?logo=reactrouter" />
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo" />
</p>

---

## What this is

Grmlin is everything one person needs to build and run a software business, given away free.

- **Grmlin.js** ([`grmlin/`](grmlin/)) is a **full-stack SaaS starter kit**: a marketing website,
  blog and docs, sign-in, teams ("spaces"), subscription billing, an API and a back office, already
  built and working together. You add your product.
- **11 React Native app templates** ([`grmlin-mobiles/`](grmlin-mobiles/)) for Expo: food
  delivery, e-commerce, fitness, banking, travel, meditation, e-learning, an AI chat, and three
  blank starters. Open one in Expo Go and make it yours.
- **Two UI kits** in the style of [shadcn/ui](https://ui.shadcn.com): **Grmlin UI** for the web
  ([`grmlin-ui/`](grmlin-ui/), on Base UI and Tailwind CSS) and **Grmlin React Native** for phones
  ([`grmlin-ui-rn/`](grmlin-ui-rn/), on NativeWind). Copy components into your app with the
  shadcn CLI.
- **A toolbox** of guides ([`zbox/`](zbox/)) for running a one-person business around the code.

The docs live at [docs.grmlin.org](https://docs.grmlin.org).

## What you can do with it

**Build anything you like with the code. The Grmlin brand isn't part of the deal.**

| ✅ The code is yours (MIT) | ❌ The brand stays Grmlin's (not licensed) |
| --- | --- |
| Use it for personal projects, client work or a product you sell | The name **Grmlin**, and the kit and app names (Grmlin UI, Grmlin Eats…) as product names |
| Change anything, delete anything, add to it | The **logos** and the **mascot**, in any form |
| Ship it, charge for what you build, keep your changes private | The **share images** (`og-image.png`, `og.png`…) |
| Copy, fork and redistribute the code | **The look of grmlin.org and its sites**, used to pass as Grmlin |
| Say your product is "built with Grmlin" | Naming your product, company or domain after Grmlin |
| Keep the Grmlin logo in it **while you build** | Shipping your product with the Grmlin name or logo still in it |

In short: **take the code, make it yours, give it your own name and logo before you launch.** The
code is under the [MIT licence](LICENSE), and its one condition is that you keep the licence text
with copies of the code. The brand is covered in [TRADEMARKS.md](TRADEMARKS.md).
This is how Next.js and most open-source projects work.

> **Version 0.1.1 is a public preview.** It works and you can build on it today, but things may
> still change between 0.x versions. Version 1.0 is when we promise they won't. See
> [CHANGELOG.md](CHANGELOG.md).

## Why

Most SaaS boilerplates give you a login page and a Stripe button, then leave you to build the
rest: the website, the team invites, the roles, the back office, the emails, the deploy. That's
months of work before your product does anything.

Grmlin is built on one rule: **every decision makes a solo developer's life easier, faster and
better at building a serious product alone.** So it's one app on one domain, one config file, one
database, one command for each job, and plain-English docs for every part. If a feature doesn't
serve a solo developer, it isn't in.

And because it's all in one repo, the website, the app, the mobile templates and the UI kits share
one look and one set of components, and you can read how any of it was made.

## What's in the repo

| Folder | What it is | Why it's here | Live at |
| --- | --- | --- | --- |
| [`grmlin/`](grmlin/) | **Grmlin.js**, the SaaS starter kit. The part most people want | This is the product: clone it, rename it, build your SaaS | [grmlin.org](https://grmlin.org) |
| [`grmlin-mobiles/`](grmlin-mobiles/) | **React Native app templates** (Expo SDK 58, Expo Router, NativeWind) | Finished-looking phone apps to start from, instead of a blank screen | [grmlin.org/react-native-starter-kits](https://grmlin.org/react-native-starter-kits) |
| [`grmlin-ui/`](grmlin-ui/) | **Grmlin UI**: React components on Base UI and Tailwind CSS, and its docs site | The web components Grmlin.js uses, for any React app | [ui.grmlin.org](https://ui.grmlin.org) |
| [`grmlin-ui-rn/`](grmlin-ui-rn/) | **Grmlin React Native**: components for Expo and NativeWind, its docs site and a preview app | The phone components the app templates use | [react-native.grmlin.org](https://react-native.grmlin.org) |
| [`zbox/`](zbox/) | **The toolbox**: guides for hosting, payments, email, analytics, mobile, launch and design | What a one-person business needs around the code. [Start at the map](zbox/zbox-map.md) | |

## Quick start: Grmlin.js

You need [Bun](https://bun.sh) 1.4+, Node 24+ and a free [Neon](https://neon.com) Postgres database.

```bash
git clone https://github.com/grmlinjs/grmlin-kit-live-n-public.git
cd grmlin-kit-live-n-public
bun install          # installs every project
bun run grm:setup    # env file, auth secret, database tables, demo data
bun run dev          # http://localhost:5173
```

Open http://localhost:5173: the website is at `/`, the docs at `/docs`, the app at `/space`, the
back office at `/studio`. Sign in with the dev buttons on `/login`. `grm:setup` asks for anything it
needs and is safe to run again. Full walkthrough:
[docs.grmlin.org/local-setup](https://docs.grmlin.org/local-setup/).

**Only want the SaaS starter?** Copy the `grmlin/` folder out on its own. It depends on nothing
else in this repo.

## How Grmlin.js works

One React Router app serves everything on one domain:

```
yourdomain.com/              website, pricing, legal pages      static HTML, built once
yourdomain.com/blog, /docs   blog and docs from MDX files        static HTML, built once
yourdomain.com/login         sign-in (Better Auth, self-hosted)
yourdomain.com/space/acme    your product, one space per customer
yourdomain.com/portal/acme   the customer's own clients (guests)
yourdomain.com/studio        your back office: users, tenants, support, audit log
yourdomain.com/api/*         one API router: auth, billing webhooks, forms, cron
jane.yourdomain.com          public pages for your users (link-in-bio, vCard)
```

- **One switchboard.** [`grmlin.config.ts`](grmlin/grmlin.config.ts) turns features on and off,
  picks the billing provider, sets the roles, and chooses how it runs: as a **static site plus
  functions** (`spa`, the cheapest, on Netlify or Cloudflare) or with **server rendering** (`ssr`,
  on Node, Docker or a Cloudflare Worker). Same code either way.
- **Features are modules.** Team, billing, sites, support, waitlist, uploads, blog, changelog and
  docs each live in their own folder under `grmlin/app/modules/` with their own switch.
  `bun run grm:make <name>` adds yours; `grm:scrap` removes one safely.
- **Spaces are the wall between customers.** Every table holding a customer's data has a
  `space_id`, and every query is scoped to it, so one customer can never see another's data.
- **Billing per space** with Stripe, Paddle or Polar: plans in the config, `grm:billing sync`
  creates them at the provider, webhooks keep your database in step. Money is whole cents,
  never floats.
- **Commands for every job.** `bun run grm` lists them: `grm:doctor` says what's missing,
  `grm:check` runs before each commit, `grm:deploy` ships.
- **Rules that catch silent bugs.** [`grmlin/AGENTS.md`](grmlin/AGENTS.md) holds 57 short rules
  (for you and your AI) about security, money, dates, loading states and layout. Most of them
  catch bugs that types and tests can't see.

The stack: **React Router 8**, **Bun**, **Vite**, **Tailwind CSS 4**, **Base UI** components,
**Better Auth**, **Neon Postgres** with **Drizzle ORM**, **Stripe / Paddle / Polar**, **Resend**
for email, **Sentry** for errors. No Next.js, no Turborepo.

## The free React Native app templates

Each one is a complete Expo app with sample data: no accounts, no server, nothing to set up.
`bun install`, then `bunx expo start`, then scan the code with Expo Go (SDK 58).

| App | What it is | Folder |
| --- | --- | --- |
| **Grmlin Eats** | Food delivery: restaurants, basket, checkout and live order tracking | [`grmlin-starter-food`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-food) |
| **Grmlin Shoes** | E-commerce: full-screen feed, shop with filters, bag and checkout | [`grmlin-starter-store`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-store) |
| **Grmlin Get Fit** | Fitness and weight loss: habits, weigh-ins, macros and steps | [`grmlin-starter-get-fit`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-get-fit) |
| **Grmlin Banking** | A mobile bank: balance, cards, payments and spending | [`grmlin-starter-banking`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-banking) |
| **Grmlin Stays** | Travel booking: explore, pick dates, book, trips and host chat | [`grmlin-starter-travel`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-travel) |
| **Grmlin Calm** | Meditation and sleep: sessions, breathing and a player | [`grmlin-starter-chill`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-chill) |
| **Grmlin Learn** | E-learning: courses, lessons, exercises and progress | [`grmlin-starter-course`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-course) |
| **Grmlin AI Chat** | An AI assistant chat: models, suggestions and history | [`grmlin-starter-ai-chat`](grmlin-mobiles/grmlin-app-starter-kits/grmlin-starter-ai-chat) |
| Grmlin Base Tabs | Blank app with a tab bar, profile and settings done | [`grmlin-base-tabs`](grmlin-mobiles/grmlin-base-tabs) |
| Grmlin Base Stack | Blank app with one screen and pages pushed on top | [`grmlin-base-stack`](grmlin-mobiles/grmlin-base-stack) |
| Grmlin Base Drawer and Tabs | Blank app with tabs and a side drawer | [`grmlin-base-draw-n-tabs`](grmlin-mobiles/grmlin-base-draw-n-tabs) |

Screenshots of each: [grmlin.org/react-native-starter-kits](https://grmlin.org/react-native-starter-kits).
Feedback sounds to pair with haptics are in [`grmlin-mobiles/haptics/`](grmlin-mobiles/haptics/).

## The UI kits

Both are "copy the code into your project" kits, like shadcn/ui: you own the components and can
change anything.

```bash
# Web (Grmlin UI): React, Base UI, Tailwind CSS
npx shadcn@latest add @grmlin/button

# Phones (Grmlin React Native): Expo, NativeWind
# Every component's page on react-native.grmlin.org has its install line.
```

Browse them: [ui.grmlin.org](https://ui.grmlin.org) (over 60 components) and
[react-native.grmlin.org](https://react-native.grmlin.org) (30 components plus sign-in screens).

## Working in this repo

- **Bun everywhere.** One `bun install` at the root installs every project.
  `bun run <script>` from the root runs Grmlin.js's scripts; the other projects have their own
  shortcuts: `ui` and `rn` (see [`package.json`](package.json)).
- **Each site deploys on its own.** Every project has its own `netlify.toml` and builds only when
  its folder changes. In Netlify, add one site per project with its folder as the **Base directory**.
- **Rules.** [`AGENTS.md`](AGENTS.md) maps the repo, [`.rules`](.rules) holds the workspace rules,
  and [`grmlin/AGENTS.md`](grmlin/AGENTS.md) the app's rules. AI coding tools (Claude Code, Cursor,
  Codex) read these too.
- **Docs come with every change.** A change to Grmlin.js updates its page on
  [docs.grmlin.org](https://docs.grmlin.org) in the same release.

## FAQ

**Is Grmlin free?**
Yes. Everything here is MIT licensed: free for personal and commercial use, no paid tier, no
licence key.

**What makes it different from other SaaS starter kits and boilerplates?**
It goes past sign-in and payments: multi-tenant spaces with roles, a customer portal, a back office,
public pages on subdomains, a blog and docs, and deploy commands, all working together. It runs on
React Router and Bun instead of Next.js, and it can run as a cheap static site plus functions.

**Can I use only part of it?**
Yes. `grmlin/` stands alone. Each React Native template is a separate Expo app. The UI kits install
one component at a time.

**Does it work with AI coding tools?**
Yes. The rules in `AGENTS.md` and the docs (also as plain markdown at
[docs.grmlin.org/llms.txt](https://docs.grmlin.org/llms.txt)) are written so an AI assistant
builds the way the project expects.

**Where do I get help?**
Read [the docs](https://docs.grmlin.org), then open an issue on GitHub.

## Contributing, security and licence

- **Contributing:** issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.
- **Security:** please report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md).
- **Licence:** the code is [MIT](LICENSE). Some folders build on other MIT projects and keep their authors'
  copyright beside ours: Grmlin UI on [basecn](https://github.com/akash3444/basecn)
  ([`grmlin-ui/LICENSE`](grmlin-ui/LICENSE)), Grmlin React Native on
  [React Native Reusables](https://github.com/founded-labs/react-native-reusables)
  ([`grmlin-ui-rn/LICENSE`](grmlin-ui-rn/LICENSE)). Everything Grmlin.js builds on is credited in
  [`grmlin/Grmlin-attributions.md`](grmlin/Grmlin-attributions.md).
- **Brand:** the Grmlin name, logos, mascot and the look of grmlin.org are not covered by the MIT
  licence. Build with them, then replace them with your own before you ship. Details:
  [TRADEMARKS.md](TRADEMARKS.md).
- **Photos** in the app templates are sample content, not MIT: they come from
  [Unsplash](https://unsplash.com) and [Pexels](https://www.pexels.com) under their own licences
  (free to use, not to resell as photos), and the sample faces from randomuser.me and pravatar.cc.
  Downloaded photos are credited in the app's `assets/img/README.md`. Replace them with your own
  before you publish an app.

---

<p align="center">
  Made for people building software on their own. If Grmlin saves you time, a star on GitHub helps others find it.
</p>
