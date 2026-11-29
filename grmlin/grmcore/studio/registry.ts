// ============================================================
// Every env variable Grmlin knows about, for Grmlin Studio → Credentials
// ============================================================
// Plain data shared by the Studio UI and its dev-server API. Add a row when
// you add an integration, and it shows up in Studio with help + links.
// ============================================================

export type CredentialGroup =
  | "Billing"
  | "App"
  | "Database"
  | "Auth"
  | "Email"
  | "OAuth"
  | "Website tools"
  | "Analytics"
  | "Monitoring"
  | "Storage"

export type Credential = {
  key: string
  label: string
  group: CredentialGroup
  /** Never sent to the Studio UI in full; shown masked. */
  secret?: boolean
  /** Needed for the app to start (when its module is on). */
  required?: boolean
  help: string
  /** Where to get it. */
  url?: string
  placeholder?: string
  /** A "Test" button calls /__grmlin/api/test/<test>. */
  test?:
    "database" | "resend" | "polar" | "stripe" | "paddle" | "sentry" | "storage"
  /** A "Generate" button fills a random secret. */
  generate?: boolean
}

export const credentials: Credential[] = [
  {
    key: "APP_URL",
    label: "App URL",
    group: "App",
    required: true,
    help: "Public origin. Auth links, emails and the sitemap use it.",
    placeholder: "http://localhost:5173",
  },
  {
    key: "PUBLIC_SITE_URL",
    label: "Canonical site URL",
    group: "App",
    help: "For SEO. Defaults to https://<domain> from grmlin.config.",
    placeholder: "https://acme.com",
  },

  {
    key: "DATABASE_URL",
    label: "Database URL (pooled)",
    group: "Database",
    secret: true,
    required: true,
    help: "App traffic. `neon checkout <branch>` writes it for you.",
    url: "https://console.neon.tech",
    test: "database",
  },
  {
    key: "DATABASE_URL_UNPOOLED",
    label: "Database URL (direct)",
    group: "Database",
    secret: true,
    help: "Used by migrations.",
  },

  {
    key: "BETTER_AUTH_SECRET",
    label: "Auth secret",
    group: "Auth",
    secret: true,
    required: true,
    help: "32+ random characters. Signs sessions; changing it signs everyone out.",
    generate: true,
  },
  {
    key: "ADMIN_EMAILS",
    label: "Platform admins",
    group: "Auth",
    help: "Comma-separated. These accounts become platform admins (Studio) at their next sign-up or sign-in. Removing one doesn't demote: use Studio → Users.",
    placeholder: "you@acme.com",
  },
  {
    key: "ROOT_ADMIN_EMAIL",
    label: "Root admin email",
    group: "Auth",
    help: "An admin account set only by this and the password below (both or neither). It's made on the first sign-in; change either on your host and redeploy.",
    placeholder: "you@acme.com",
  },
  {
    key: "ROOT_ADMIN_PASSWORD",
    label: "Root admin password",
    group: "Auth",
    secret: true,
    help: "12+ characters. A new value replaces the old password at the next sign-in and signs out every session.",
  },

  {
    key: "RESEND_API_KEY",
    label: "Resend API key",
    group: "Email",
    secret: true,
    help: "Without it, emails print to the dev terminal. Required in production.",
    url: "https://resend.com/api-keys",
    test: "resend",
  },
  {
    key: "EMAIL_FROM",
    label: "From address",
    group: "Email",
    help: "Must use a domain verified in Resend.",
    placeholder: "Acme <noreply@acme.com>",
  },
  {
    key: "SUPPORT_EMAIL",
    label: "Support inbox",
    group: "Email",
    help: "Where new support tickets and replies are emailed (comma-separated). Empty: ADMIN_EMAILS.",
    placeholder: "support@acme.com",
  },

  {
    key: "GITHUB_CLIENT_ID",
    label: "GitHub client ID",
    group: "OAuth",
    help: "Callback: {APP_URL}/api/auth/callback/github",
    url: "https://github.com/settings/developers",
  },
  {
    key: "GITHUB_CLIENT_SECRET",
    label: "GitHub client secret",
    group: "OAuth",
    secret: true,
    help: "From the same GitHub OAuth app.",
  },
  {
    key: "GOOGLE_CLIENT_ID",
    label: "Google client ID",
    group: "OAuth",
    help: "Callback: {APP_URL}/api/auth/callback/google",
    url: "https://console.cloud.google.com/apis/credentials",
  },
  {
    key: "GOOGLE_CLIENT_SECRET",
    label: "Google client secret",
    group: "OAuth",
    secret: true,
    help: "From the same Google OAuth client.",
  },

  {
    key: "PUBLIC_FORMSPREE_FORM_ID",
    label: "Formspree form ID",
    group: "Website tools",
    help: "The id at the end of your form's endpoint.",
    url: "https://formspree.io/forms",
    placeholder: "xyzabcd",
  },
  {
    key: "PUBLIC_WHATSAPP_NUMBER",
    label: "WhatsApp number",
    group: "Website tools",
    help: "International format.",
    placeholder: "+55 11 99999 9999",
  },
  {
    key: "PUBLIC_WHATSAPP_MESSAGE",
    label: "WhatsApp first message",
    group: "Website tools",
    help: "Prefilled text when someone taps the button.",
  },
  {
    key: "PUBLIC_TAWK_PROPERTY_ID",
    label: "Tawk property ID",
    group: "Website tools",
    help: "Administration → Chat Widget → in the embed URL.",
    url: "https://dashboard.tawk.to",
  },
  {
    key: "PUBLIC_TAWK_WIDGET_ID",
    label: "Tawk widget ID",
    group: "Website tools",
    help: "The second id in the embed URL.",
  },

  {
    key: "PUBLIC_UMAMI_WEBSITE_ID",
    label: "Umami website ID",
    group: "Analytics",
    help: "Settings → Websites → Edit.",
    url: "https://cloud.umami.is",
  },
  {
    key: "PUBLIC_UMAMI_SCRIPT_URL",
    label: "Umami script URL",
    group: "Analytics",
    help: "Only when self-hosting Umami.",
    placeholder: "https://analytics.acme.com/script.js",
  },
  {
    key: "PUBLIC_PLAUSIBLE_DOMAIN",
    label: "Plausible domain",
    group: "Analytics",
    help: "The site domain as added in Plausible.",
    url: "https://plausible.io",
  },
  {
    key: "PUBLIC_GA_MEASUREMENT_ID",
    label: "GA4 measurement ID",
    group: "Analytics",
    help: "Admin → Data streams.",
    placeholder: "G-XXXXXXX",
  },

  {
    key: "SENTRY_DSN",
    label: "Sentry DSN (server)",
    group: "Monitoring",
    help: "Errors from /api, SSR and cron jobs. Settings → Projects → Client Keys (DSN).",
    url: "https://sentry.io",
    placeholder: "https://abc@o123.ingest.sentry.io/456",
    test: "sentry",
  },
  {
    key: "PUBLIC_SENTRY_DSN",
    label: "Sentry DSN (browser)",
    group: "Monitoring",
    help: "Browser errors, production builds only. Usually the same DSN.",
  },
  {
    key: "PUBLIC_SENTRY_TRACES_SAMPLE_RATE",
    label: "Trace sample rate",
    group: "Monitoring",
    help: "0–1 share of page loads with performance tracing. 0 = errors only.",
    placeholder: "0",
  },
  {
    key: "STORAGE_ENDPOINT",
    label: "S3 endpoint",
    group: "Storage",
    help: "Any S3-compatible bucket: Neon Object Storage, Cloudflare R2, AWS S3, Tigris. Turns on uploads in /app.",
    placeholder: "https://<account>.r2.cloudflarestorage.com",
    test: "storage",
  },
  {
    key: "STORAGE_BUCKET",
    label: "Bucket",
    group: "Storage",
    help: "Allow PUT from your APP_URL in the bucket's CORS settings.",
  },
  {
    key: "STORAGE_ACCESS_KEY_ID",
    label: "Access key ID",
    group: "Storage",
    help: "A key limited to this bucket (read + write).",
  },
  {
    key: "STORAGE_SECRET_ACCESS_KEY",
    label: "Secret access key",
    group: "Storage",
    secret: true,
    help: "Shown once when you create the key.",
  },
  {
    key: "STORAGE_REGION",
    label: "Region",
    group: "Storage",
    help: '"auto" for R2 (the default); the bucket\'s region elsewhere.',
    placeholder: "auto",
  },
  {
    key: "STORAGE_PUBLIC_URL",
    label: "Public URL",
    group: "Storage",
    help: "Where uploaded files are read from: the bucket's public URL or a custom domain/CDN.",
    placeholder: "https://files.acme.com",
  },
  {
    key: "CRON_SECRET",
    label: "Cron secret",
    group: "App",
    secret: true,
    help: "Lets external schedulers call POST /api/cron/<job> (Bearer token). Not needed for the built-in schedules.",
    generate: true,
  },
  {
    key: "CLIENT_IP_HEADER",
    label: "Client IP header",
    group: "App",
    help: "Only behind a proxy the target doesn't know (Fly: fly-client-ip, nginx: x-real-ip). Used for sign-in rate limits and the audit log.",
  },
  {
    key: "HOST_HEADER",
    label: "Host header",
    group: "App",
    help: "Only behind a proxy that rewrites Host (nginx by default): the header holding the original host, e.g. x-forwarded-host. Used to route <site>.<domain>.",
  },
]

/** Value shapes the Studio API returns for env vars. */
export type EnvStatus = Record<
  string,
  { set: boolean; value?: string; masked?: string }
>
