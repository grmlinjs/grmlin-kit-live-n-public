// ============================================================
// Grmlin config: types + defineGrmlin()
// ============================================================
// `grmlin.config.ts` at the repo root is the switchboard for the whole app.
// It is read at build time (react-router.config.ts, vite.config.ts, routes.ts)
// and at runtime (env validation, feature switches). Keep it plain data:
// no imports from app/ or server/, so every tool can load it.
// ============================================================

import type { GrmlinRoles } from "./roles.ts"

export type GrmlinMode =
  /** Static website/blog/docs + client-rendered /app + /api as functions. */
  | "spa"
  /** Static website/blog/docs + server-rendered app + /api as resource routes. */
  | "ssr"

/**
 * Where it deploys:
 *   "netlify"    → spa (static + functions)
 *   "node"       → ssr: one Node server (bun run start, Docker, Fly, Railway…)
 *   "cloudflare" → spa (static assets + one Worker for /api) or ssr (Worker)
 */
export type GrmlinTarget = "netlify" | "node" | "cloudflare"

export type SocialProvider = "github" | "google"

/**
 * Core areas and features, plus one switch per folder in app/modules
 * (`team: false` turns that module off; a module is on unless it says false).
 */
export type GrmlinModules = {
  [moduleId: string]: unknown
  /** Marketing site at `/`. Always static. */
  website: boolean
  /** The blog module (app/modules/blog), at `/blog`. Always static. */
  blog?: boolean
  /** The docs module (app/modules/docs), at `/docs`. Always static. */
  docs?: boolean
  /** Public pages on subdomains (<slug>.domain.com): link-in-bio, vCard, profile. */
  sites?: boolean
  /** Auth + the product at `/space/<slug>`. Needs `/api` (functions or SSR). */
  app: boolean
  auth: {
    /** OAuth buttons to show. Each only works once its keys are in the env. */
    providers: SocialProvider[]
    /** Allow new accounts. Turn off for invite-only / private beta. */
    signup: boolean
  }
}

export type ChatTool = "whatsapp" | "tawk"
export type AnalyticsTool = "umami" | "plausible" | "ga4"

/**
 * Third-party tools for the website. Each is listed here to switch it on AND
 * needs its public ID in the env (PUBLIC_* vars, see .env.example). Listed but
 * no ID = off, so the template never breaks for a missing key.
 */
export type GrmlinIntegrations = {
  /** Contact form backend for the static site. */
  forms: "formspree" | false
  /** Floating contact buttons / live chat. */
  chat: ChatTool[]
  /** Privacy-friendly analytics first; scripts load in production builds only. */
  analytics: AnalyticsTool[]
  /**
   * Error reporting. "sentry" + SENTRY_DSN (server) and/or PUBLIC_SENTRY_DSN
   * (browser). Optional in the type so older configs keep working.
   */
  errors?: "sentry" | false
}

/**
 * Scheduled jobs: job name → cron schedule (5 fields, UTC), e.g.
 * `{ cleanup: "0 3 * * *" }`. The job itself is a function with the same
 * name in grmcore/server/cron/jobs.server.ts. Each target runs them natively:
 * Netlify scheduled functions, Cloudflare cron triggers, an in-process timer
 * on the Node server. Any target can also call POST /api/cron/<name> with
 * `Authorization: Bearer $CRON_SECRET` (GitHub Actions, cron-job.org, …).
 */
export type GrmlinCron = Record<string, string>

/** Frontmatter field types (Decap-style). Grmlin Studio renders a form input per type. */
export type ContentFieldType =
  | "string" // one line
  | "text" // multi-line
  | "date" // YYYY-MM-DD
  | "number"
  | "boolean"
  | "image" // path under /public or a URL
  | "list" // list of strings
  | "icon" // lucide icon name

export type ContentField = {
  type: ContentFieldType
  required?: boolean
  /** Shown as help text in Grmlin Studio. */
  hint?: string
}

export type ContentCollection = {
  /** Folder under the repo root holding .mdx files, e.g. "content/blog". */
  dir: string
  /** URL prefix the entries are served under ("" = site root, e.g. /privacy). */
  route: string
  /** Frontmatter fields. `title` is always required. */
  fields: Record<string, ContentField>
}

export type GrmlinContent = {
  blog: ContentCollection
  docs: ContentCollection
  legal: ContentCollection
  /** What changed in your product, newest first (the changelog module, /changelog). */
  changelog: ContentCollection
}

/** "lifetime" is one payment that keeps the plan for good (a launch deal). */
export type BillingInterval = "monthly" | "yearly" | "lifetime"

/**
 * A plan. Prices are what you show; what's charged lives at the provider
 * (Polar, Stripe or Paddle). Their product/price IDs differ between sandbox
 * and production, so they come from the env by convention, e.g. for "pro":
 *   POLAR_PRODUCT_PRO_MONTHLY / STRIPE_PRICE_PRO_YEARLY / PADDLE_PRICE_PRO_LIFETIME
 * `bun run grm:billing sync` creates them from these prices (grmcore/billing.ts).
 */
export type BillingPlan = {
  /** Stable id stored on the workspace's subscription, e.g. "pro". */
  id: string
  name: string
  description: string
  /**
   * Prices in integer cents (1200 = 12.00); omit for a free plan.
   * `lifetimeCents`: also sell it as one payment, kept for good (a launch deal).
   */
  price?: { monthlyCents: number; yearlyCents: number; lifetimeCents?: number }
  features: string[]
  /** Visually highlight on pricing pages. */
  highlight?: boolean
}

export type GrmlinBilling = {
  /**
   * Who takes the money. "polar" and "paddle" are merchants of record: they
   * sell to your customer and handle tax/VAT. "stripe": you're the merchant.
   */
  provider: "polar" | "stripe" | "paddle" | false
  currency: string
  /** The plan a workspace is on without a subscription. */
  freePlan: string
  plans: BillingPlan[]
}

export type GrmlinConfig = {
  /** Product name, used in emails, titles and the UI. */
  name: string
  /** Root domain in production, e.g. "acme.com". */
  domain: string
  mode: GrmlinMode
  target: GrmlinTarget
  modules: GrmlinModules
  integrations: GrmlinIntegrations
  content: GrmlinContent
  billing: GrmlinBilling
  /** Grmlin Studio (/studio). */
  studio?: {
    /**
     * Platform admins must use two-factor sign-in (an authenticator app) to
     * use Studio. Enforced in production builds; default true.
     */
    requireTwoFactor?: boolean
  }
  /** Spaces (workspaces). */
  spaces?: {
    /**
     * The most people (team and guests) one space can have; invites past it
     * are refused. Default 1000. Better Auth's own default is 100, which a
     * space with a client portal outgrows fast.
     */
    maxMembers?: number
  }
  /** API keys (grmcore/server/api-keys/api-keys.server.ts). */
  apiKeys?: {
    /**
     * Requests per minute, per key; more get 429 with Retry-After. Default 120.
     * Counted in the database, so it holds across serverless instances.
     */
    requestsPerMinute?: number
  }
  /** Space roles and what each may do (grmcore/roles.ts). Default: owner, admin, member, guest. */
  roles?: GrmlinRoles
  cron?: GrmlinCron
}

/** Identity function that gives `grmlin.config.ts` full type checking. */
export function defineGrmlin(config: GrmlinConfig): GrmlinConfig {
  return config
}
