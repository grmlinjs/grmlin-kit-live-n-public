# sys-application

The parts of the Grmlin app you can choose between, one folder per option: what it is, how to set
it up (account, keys, sandbox, webhooks), and how Grmlin uses it.

| Folder | Options | In the app today |
| --- | --- | --- |
| `db/` | neon, supabase, sqlite | Neon (`neon/`) |
| `payments/` | polar, stripe, lemon-sq, plaid, brasil (asaas, pix, stripe) | Polar and Stripe (`core/server/billing/`) |
| `email/` | resend | Resend |
| `storage/` | any S3-compatible bucket | yes (`core/server/storage/`) |
| `monitoring/` | sentry | Sentry |
| `analytics/` | posthog | Umami, Plausible, GA4 (self-hosted Umami: `../sys-business/analytics-umami`) |
| `content/` | decap-cms | Grmlin's own content system |
| `integrations/` | google, firebase | — |

When an option becomes real code (say Lemon Squeezy or Asaas as a billing provider), the code
goes into the app (`core/` or a module) and its folder here keeps the setup guide.
