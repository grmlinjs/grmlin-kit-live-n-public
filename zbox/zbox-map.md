# zbox map

Everything in the toolbox. For you, and for your AI: read this first, then the folder's `README.md`
or `AGENTS.md`. Tools marked **pull** are cloned beside `grmlin/` with `bun run grm:tool pull <name>`;
the rest are guides. Licences matter: MIT and Apache-2.0 are free to use and change; check the others.

## sys-business: tools the business runs on

| Tool | What | Licence | Guide | Get it |
| --- | --- | --- | --- | --- |
| Umami | Website analytics, no cookies | MIT | `sys-business/analytics-umami/` | pull `umami` |
| Beszel | Server monitoring and alerts | MIT | `sys-business/uptime-beszel/` | pull `beszel` |
| WaCRM | WhatsApp CRM | MIT | `sys-business/crm-wacrm/` | pull `wacrm` |
| TaRM Pro (Atomic CRM) | Your CRM: contacts, companies, deals | MIT | `sys-business/crm-atomic/` | `crm/` (no public repo yet) |
| OpenMoji | Emoji, SVG and PNG | CC BY-SA 4.0 | `sys-business/content-operations/openemoji/` | pull `openemoji` |
| Coolify | Deploy tools on your server with domains and HTTPS | Apache-2.0 | `sys-business/business-os-servers/business-os-coolify/` | installer script |
| Hostinger VPS | Cheap server for your tools | paid | `sys-business/business-os-servers/business-os-server-cheap-hostinger/` | guide |
| Vultr | Faster server, hourly billing | paid | `sys-business/business-os-servers/business-os-server-vultr-power/` | guide |
| Content tools | LLMs, AI content, image generation | | `sys-business/content-operations/` | notes |

## sys-application: the parts of the app you choose

| Area | Options | Guide |
| --- | --- | --- |
| Database | Neon (default), Supabase, SQLite | `sys-application/db/` |
| Payments | Polar (default), Stripe, Lemon Squeezy, Plaid, Brazil | `sys-application/payments/` |
| Email | Resend | `sys-application/email/resend/` |
| Storage | S3-compatible (R2, Neon, S3) | `sys-application/storage/` |
| Monitoring | Sentry | `sys-application/monitoring/sentry/` |
| Analytics | PostHog (product), Umami (website: see above) | `sys-application/analytics/posthog/` |
| Content | Decap CMS | `sys-application/content/decap-cms/` |
| Integrations | Google, Firebase | `sys-application/integrations/` |

## The other systems

| System | What's there |
| --- | --- |
| `sys-hosting/` | Netlify (default: `bun run grm:deploy`), Vercel, Cloudflare Workers, Docker |
| `sys-design/` | Theming, the colour profile, brand files, the UI kit (Base UI notes; Grmlin UI → ui.grmlin.org) |
| `sys-mobile/` | Capacitor, Expo, RevenueCat, Apple and Google developer accounts, native UI standards |
| `sys-ai/` | MCP servers and AI features |
| `sys-launch/` | Go-live checklist, SEO, listings, legal templates |
| `plans/` | `roadmap.md` (what gets built), `releases.md` (what ships to GitHub, how, and the version tracker) |
| `grmlin-marketing/` | The owner's content work for grmlin.org/guides (kept out of the public repo): start at `content-operations.md` (the steps, and how to restart), then `content-plan.md` (the strategy) |
| `sys-cli/` | Every `grm:*` command |
| `sys-secrets/` | Your own keys and notes (git-ignored) |

## Add something

A tool: a folder with `tool.json` (`name`, `title`, `summary`, `license`, `homepage`, `repo`),
`README.md` and `AGENTS.md`, plus a row here. A guide: a folder with a `README.md`, plus a row here.
