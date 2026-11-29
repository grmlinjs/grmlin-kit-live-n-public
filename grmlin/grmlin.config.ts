import { defineGrmlin } from "./grmcore/config.ts"

// The switchboard. Grmlin Studio (/studio, while `bun run dev` runs) edits this file for you.
export default defineGrmlin({
  name: "Grmlin",
  domain: "grmlin.org",

  // "spa": static pages + client-rendered app + /api as functions (cheapest, simplest)
  // "ssr": static pages + server-rendered app + /api inside the server
  // target: "netlify" (spa) · "cloudflare" (spa or ssr) · "node" (ssr: Docker, Fly, …)
  mode: "spa",
  target: "netlify",

  modules: {
    website: true,
    blog: true,
    docs: true,
    sites: true,
    app: true,
    auth: {
      providers: ["github", "google"],
      signup: true,
    },
  },

  // Website tools. Each also needs its PUBLIC_* id in .env (see .env.example).
  integrations: {
    forms: "formspree",
    chat: ["whatsapp", "tawk"],
    analytics: ["umami"],
    // Error reporting: needs SENTRY_DSN (server) / PUBLIC_SENTRY_DSN (browser).
    errors: "sentry",
  },

  // Studio is your back office: in production, platform admins must turn on
  // two-factor sign-in (Account → Security) before they can use it.
  studio: { requireTwoFactor: true },

  // API keys (Settings → API keys, Studio → API keys): requests a minute each.
  apiKeys: { requestsPerMinute: 120 },

  // People (team + guests) per space; invites past it are refused.
  spaces: { maxMembers: 1000 },

  // Who can do what inside a space. Permissions are "<thing>:<action>": core
  // has space, member, billing and apikey; each module adds its own (module.ts →
  // permissions). "*" = everything, "site:*" = every site action. "owner" must
  // exist; roles with portal: true are outside people who see /portal only.
  roles: {
    owner: { label: "Owner", description: "Everything, including billing and deleting the space.", can: "*" },
    admin: { label: "Admin", description: "Manages the space, its people, billing and API keys.", can: ["space:update", "member:*", "billing:*", "apikey:*", "site:*", "ticket:*", "upload:*"] },
    member: { label: "Member", description: "Works in the space.", can: ["site:create", "site:update", "ticket:create", "upload:create"] },
    guest: { label: "Guest", description: "Someone outside the team. Sees only the portal.", portal: true },
  },

  // Scheduled jobs: name → schedule (cron syntax, UTC). The code for each lives
  // in grmcore/server/cron/jobs.server.ts. Run one now from Studio → Cron.
  cron: {
    cleanup: "0 3 * * *", // daily 03:00 UTC: expired sessions, invites, old webhook logs, old audit rows
  },

  // Content collections: MDX files with YAML frontmatter, edited in your IDE
  // (or Grmlin Studio later). Fields are validated at build time.
  content: {
    blog: {
      dir: "content/blog",
      route: "/blog",
      fields: {
        title: { type: "string", required: true },
        description: { type: "text", required: true },
        date: { type: "date", required: true },
        image: { type: "image" },
        tags: { type: "list" },
        draft: { type: "boolean", hint: "Drafts are hidden from the site." },
      },
    },
    docs: {
      dir: "content/docs",
      route: "/docs",
      fields: {
        title: { type: "string", required: true },
        description: { type: "text" },
        icon: { type: "icon" },
        order: {
          type: "number",
          hint: "Position in the sidebar (lower first).",
        },
      },
    },
    legal: {
      dir: "content/legal",
      route: "",
      fields: {
        title: { type: "string", required: true },
        description: { type: "text" },
        updated: { type: "date" },
      },
    },
    changelog: {
      dir: "content/changelog",
      route: "/changelog",
      fields: {
        title: { type: "string", required: true },
        description: { type: "text", required: true },
        date: { type: "date", required: true },
        tags: { type: "list", hint: "e.g. new, improved, fixed" },
        draft: { type: "boolean", hint: "Drafts are hidden from the site." },
      },
    },
  },

  // Billing is per workspace (tenant). Prices are in cents; the provider
  // (polar, stripe or paddle) sells them, with their ids in the env.
  // bun run grm:billing sync creates them there. lifetimeCents: also sold as
  // one payment, kept for good (a launch deal).
  billing: {
    provider: "polar",
    currency: "USD",
    freePlan: "free",
    plans: [
      {
        id: "free",
        name: "Free",
        description: "Free for everyone",
        features: ["1 project", "Website + blog", "Community support", "All core features"],
      },
      {
        id: "pro",
        name: "Pro",
        description: "For a growing product",
        price: { monthlyCents: 1200, yearlyCents: 10800, lifetimeCents: 29900 },
        features: ["Unlimited projects", "Custom domain", "Priority email support", "Advanced analytics", "Remove branding"],
        highlight: true,
      },
      {
        id: "business",
        name: "Business",
        description: "For teams that rely on it",
        price: { monthlyCents: 3900, yearlyCents: 34800 },
        features: ["Everything in Pro", "Team members", "Roles & permissions", "Audit log", "Dedicated onboarding"],
      },
    ],
  },
})


