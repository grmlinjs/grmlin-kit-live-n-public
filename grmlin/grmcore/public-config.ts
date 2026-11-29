// ============================================================
// Public config: the slice of grmlin.config + env the browser may see
// ============================================================
// Served to the browser as the `virtual:grmlin/public` module by the Grmlin
// Vite plugin (fresh in dev, fixed at build). Only PUBLIC_* env vars and non-secret
// config go in here. Never secrets.
// ============================================================

import type { BillingPlan, GrmlinConfig, SocialProvider } from "./config.ts"
import { DEFAULT_ROLES, type GrmlinRoles } from "./roles.ts"

type Env = Record<string, string | undefined>

export type GrmlinPublicConfig = {
  name: string
  mode: GrmlinConfig["mode"]
  /** Canonical origin for SEO (PUBLIC_SITE_URL, else https://<domain>). */
  siteUrl: string
  modules: {
    website: boolean
    blog: boolean
    docs: boolean
    sites: boolean
    /** The waitlist module: "Get started" goes to /waitlist while sign-ups are closed. */
    waitlist: boolean
    /** The changelog module (/changelog, /changelog/rss.xml). */
    changelog: boolean
    app: boolean
  }
  /** Root domain, e.g. "acme.com" (sites live on <slug>.<domain>). */
  domain: string
  auth: {
    /** Providers listed in config AND with both keys present in the env. */
    providers: SocialProvider[]
    signup: boolean
  }
  /** Studio: platform admins need two-factor sign-in (production). */
  studio: { requireTwoFactor: boolean }
  /** Space roles (grmlin.config.ts → roles): labels and permissions, for UI checks. */
  roles: GrmlinRoles
  /** File uploads (any S3-compatible bucket): on when STORAGE_* are set. */
  uploads: { enabled: boolean }
  billing: {
    /** On when a provider is chosen AND its secret key is set. */
    enabled: boolean
    provider: GrmlinConfig["billing"]["provider"]
    /** Paddle.js on /billing/pay: a client-side token (public by design) and the environment. */
    paddle?: { clientToken: string; environment: "sandbox" | "production" }
    currency: string
    freePlan: string
    plans: BillingPlan[]
  }
  integrations: {
    formspree?: { formId: string }
    whatsapp?: { number: string; message?: string }
    tawk?: { propertyId: string; widgetId: string }
    umami?: { websiteId: string; scriptUrl: string }
    plausible?: { domain: string; scriptUrl: string }
    ga4?: { measurementId: string }
    /** Browser error reporting (production builds only). */
    sentry?: {
      dsn: string
      environment?: string
      /** 0–1 share of page loads traced (performance). Default 0. */
      tracesSampleRate: number
    }
  }
}

const providerEnv: Record<SocialProvider, [string, string]> = {
  github: ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"],
  google: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
}

/** Returns the value only when the tool is switched on and every var is set. */
function when<T>(
  on: boolean,
  vars: (string | undefined)[],
  value: () => T
): T | undefined {
  return on && vars.every(Boolean) ? value() : undefined
}

export function publicConfig(
  config: GrmlinConfig,
  env: Env
): GrmlinPublicConfig {
  const { integrations: i } = config
  const chat = new Set(i.chat)
  const analytics = new Set(i.analytics)

  return {
    name: config.name,
    mode: config.mode,
    domain: config.domain,
    siteUrl: (env.PUBLIC_SITE_URL || `https://${config.domain}`).replace(
      /\/$/,
      ""
    ),
    modules: {
      website: config.modules.website,
      // Modules are on unless they say false (grmcore/modules/generate.ts).
      blog: config.modules.blog !== false,
      docs: config.modules.docs !== false,
      sites: config.modules.sites !== false,
      waitlist: (config.modules as Record<string, unknown>).waitlist !== false,
      changelog:
        (config.modules as Record<string, unknown>).changelog !== false,
      app: config.modules.app,
    },
    auth: {
      providers: config.modules.auth.providers.filter((p) =>
        providerEnv[p].every((key) => Boolean(env[key]))
      ),
      signup: config.modules.auth.signup,
    },
    studio: { requireTwoFactor: config.studio?.requireTwoFactor ?? true },
    roles: config.roles ?? DEFAULT_ROLES,
    uploads: {
      enabled: [
        "STORAGE_ENDPOINT",
        "STORAGE_BUCKET",
        "STORAGE_ACCESS_KEY_ID",
        "STORAGE_SECRET_ACCESS_KEY",
        "STORAGE_PUBLIC_URL",
      ].every((k) => Boolean(env[k])),
    },
    billing: {
      enabled:
        (config.billing.provider === "polar" &&
          Boolean(env.POLAR_ACCESS_TOKEN)) ||
        (config.billing.provider === "stripe" &&
          Boolean(env.STRIPE_SECRET_KEY)) ||
        (config.billing.provider === "paddle" &&
          Boolean(env.PADDLE_API_KEY) &&
          Boolean(env.PUBLIC_PADDLE_CLIENT_TOKEN)),
      provider: config.billing.provider,
      paddle:
        config.billing.provider === "paddle" && env.PUBLIC_PADDLE_CLIENT_TOKEN
          ? {
              clientToken: env.PUBLIC_PADDLE_CLIENT_TOKEN,
              environment:
                env.PADDLE_ENVIRONMENT === "production"
                  ? "production"
                  : "sandbox",
            }
          : undefined,
      currency: config.billing.currency,
      freePlan: config.billing.freePlan,
      plans: config.billing.plans,
    },
    integrations: {
      formspree: when(
        i.forms === "formspree",
        [env.PUBLIC_FORMSPREE_FORM_ID],
        () => ({
          formId: env.PUBLIC_FORMSPREE_FORM_ID!,
        })
      ),
      whatsapp: when(
        chat.has("whatsapp"),
        [env.PUBLIC_WHATSAPP_NUMBER],
        () => ({
          number: env.PUBLIC_WHATSAPP_NUMBER!.replace(/[^\d]/g, ""),
          message: env.PUBLIC_WHATSAPP_MESSAGE || undefined,
        })
      ),
      tawk: when(
        chat.has("tawk"),
        [env.PUBLIC_TAWK_PROPERTY_ID, env.PUBLIC_TAWK_WIDGET_ID],
        () => ({
          propertyId: env.PUBLIC_TAWK_PROPERTY_ID!,
          widgetId: env.PUBLIC_TAWK_WIDGET_ID!,
        })
      ),
      umami: when(
        analytics.has("umami"),
        [env.PUBLIC_UMAMI_WEBSITE_ID],
        () => ({
          websiteId: env.PUBLIC_UMAMI_WEBSITE_ID!,
          // Umami Cloud by default; point at your own instance when self-hosting.
          scriptUrl:
            env.PUBLIC_UMAMI_SCRIPT_URL || "https://cloud.umami.is/script.js",
        })
      ),
      plausible: when(
        analytics.has("plausible"),
        [env.PUBLIC_PLAUSIBLE_DOMAIN],
        () => ({
          domain: env.PUBLIC_PLAUSIBLE_DOMAIN!,
          // The manual variant: page views are sent by usePageviews(),
          // website pages only (app/features/growth/components/growth-analytics-script.tsx).
          scriptUrl:
            env.PUBLIC_PLAUSIBLE_SCRIPT_URL ||
            "https://plausible.io/js/script.manual.js",
        })
      ),
      ga4: when(analytics.has("ga4"), [env.PUBLIC_GA_MEASUREMENT_ID], () => ({
        measurementId: env.PUBLIC_GA_MEASUREMENT_ID!,
      })),
      sentry: when(i.errors === "sentry", [env.PUBLIC_SENTRY_DSN], () => ({
        dsn: env.PUBLIC_SENTRY_DSN!,
        environment: env.PUBLIC_SENTRY_ENVIRONMENT || undefined,
        tracesSampleRate: Math.min(
          1,
          Math.max(0, Number(env.PUBLIC_SENTRY_TRACES_SAMPLE_RATE) || 0)
        ),
      })),
    },
  }
}
