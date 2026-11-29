// ============================================================
// Server environment — validated once, on first use
// ============================================================
// Lazy on purpose: the build prerenders marketing pages, and that must work in
// CI without database or auth secrets. Nothing reads env until a request needs it.
// ============================================================

import { z } from "zod"

import { envVersion } from "~grmcore/env-sync"

// Local development: Neon's CLI writes .env.local (`neon checkout <branch>`).
// Values already in the real environment always win.
function loadLocalEnvFiles() {
  for (const file of [".env.local", ".env"]) {
    try {
      process.loadEnvFile(file)
    } catch {
      // not present
    }
  }
}

const optional = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined))

const schema = z
  .object({
    /** Unset: "production" when APP_URL is https, so a host that forgets it
     * still gets rate limits, required 2FA and no dev shortcuts. */
    NODE_ENV: z.enum(["development", "production", "test"]).optional(),

    /** Public origin of the app, e.g. https://grmlin.dev. Used for auth callbacks, emails, sitemap. */
    APP_URL: z.url().default("http://localhost:5173"),

    // Database (Neon)
    DATABASE_URL: z
      .string()
      .min(1, "DATABASE_URL is required — run `neon checkout dev`"),
    DATABASE_URL_UNPOOLED: optional,

    // Better Auth
    BETTER_AUTH_SECRET: z
      .string()
      .min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),

    /** Comma-separated emails that get the platform "admin" role (Grmlin Studio). */
    ADMIN_EMAILS: optional,
    /** The root admin: an account set entirely by these two settings
     * (grmcore/server/auth/auth-root-admin.server.ts). Change either on the
     * host, redeploy, and the next sign-in uses them. Both or neither. */
    ROOT_ADMIN_EMAIL: optional.pipe(z.email("ROOT_ADMIN_EMAIL must be an email address").optional()),
    ROOT_ADMIN_PASSWORD: optional.pipe(
      z
        .string()
        .min(12, "ROOT_ADMIN_PASSWORD must be at least 12 characters")
        .optional()
    ),
    /** Where new support tickets are emailed (the support module). Default: ADMIN_EMAILS. */
    SUPPORT_EMAIL: optional,

    // OAuth providers — each is enabled only when both values are set.
    GITHUB_CLIENT_ID: optional,
    GITHUB_CLIENT_SECRET: optional,
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,

    // Billing (grmlin.config.ts → billing.provider). Product/price ids per plan
    // are read by convention (grmcore/billing.ts): POLAR_PRODUCT_<PLAN>_<INTERVAL>,
    // STRIPE_PRICE_<PLAN>_<INTERVAL>, PADDLE_PRICE_<PLAN>_<INTERVAL>.
    POLAR_ACCESS_TOKEN: optional,
    POLAR_WEBHOOK_SECRET: optional,
    POLAR_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
    STRIPE_SECRET_KEY: optional,
    STRIPE_WEBHOOK_SECRET: optional,
    PADDLE_API_KEY: optional,
    PADDLE_WEBHOOK_SECRET: optional,
    PADDLE_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),

    // Monitoring (grmlin.config.ts → integrations.errors). Read directly by
    // grmcore/server/monitoring/report.server.ts so a broken env can still be reported.
    SENTRY_DSN: optional,
    SENTRY_ENVIRONMENT: optional,

    // File storage: any S3-compatible bucket (grmcore/server/storage/storage.server.ts).
    STORAGE_ENDPOINT: optional,
    STORAGE_BUCKET: optional,
    STORAGE_ACCESS_KEY_ID: optional,
    STORAGE_SECRET_ACCESS_KEY: optional,
    STORAGE_REGION: optional,
    STORAGE_PUBLIC_URL: optional,

    /** The header your host puts the client IP in, if not the target's own
     * (grmcore/server/http/client-ip.server.ts). */
    CLIENT_IP_HEADER: optional,
    HOST_HEADER: optional,

    /** Bearer token for POST /api/cron/<job> (external schedulers). */
    CRON_SECRET: optional,

    // Email — without RESEND_API_KEY, emails are printed to the server console.
    RESEND_API_KEY: optional,
    EMAIL_FROM: z.string().default("Grmlin <onboarding@resend.dev>"),
  })
  .refine((e) => Boolean(e.ROOT_ADMIN_EMAIL) === Boolean(e.ROOT_ADMIN_PASSWORD), {
    message: "Set ROOT_ADMIN_EMAIL and ROOT_ADMIN_PASSWORD together (or neither)",
    path: ["ROOT_ADMIN_PASSWORD"],
  })
  .transform((e) => ({
    ...e,
    NODE_ENV:
      e.NODE_ENV ??
      (e.APP_URL.startsWith("https://") ? "production" : "development"),
  }))

export type Env = z.infer<typeof schema>

let cached: { env: Env; version: number } | undefined

/**
 * A required setting is missing or wrong. The API answers it with a plain
 * "not set up yet" in development (router.server.ts), so a fresh clone with no
 * database says what to do instead of "Could not create your account".
 */
export class EnvError extends Error {
  override name = "EnvError"
  constructor(
    message: string,
    /** The settings that are missing (not just wrong). */
    readonly missing: string[]
  ) {
    super(message)
  }
}

/** Validated env. In dev it refreshes when .env files change (see grmcore/env-sync.ts). */
export function env(): Env {
  if (cached && cached.version === envVersion()) return cached.env
  loadLocalEnvFiles()
  const parsed = schema.safeParse(process.env)
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n")
    const missing = parsed.error.issues
      // Absent or empty (KEY= in an env file) both mean "not set".
      .filter((i) => !process.env[String(i.path[0])])
      .map((i) => String(i.path[0]))
    throw new EnvError(
      missing.length
        ? `Not set up yet: ${missing.join(", ")} ${missing.length > 1 ? "are" : "is"} missing. Run \`bun run grm:setup\` (or see .env.example).`
        : `Invalid environment variables:\n${issues}\nSee .env.example.`,
      missing
    )
  }
  cached = { env: parsed.data, version: envVersion() }
  return cached.env
}
