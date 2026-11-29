# billing

The page where a space picks and pays for a plan, at `/space/<slug>/billing`, and its API:

| Endpoint                                   |                                                          |
| ------------------------------------------ | -------------------------------------------------------- |
| `GET /api/spaces/<slug>/billing`           | the plan and subscription (any team member)              |
| `POST /api/spaces/<slug>/billing/checkout` | `{ plan, interval }` → a checkout URL (`billing:manage`) |
| `POST /api/spaces/<slug>/billing/portal`   | the provider's customer portal (`billing:manage`)        |

**What stays in core:** plans (`grmlin.config.ts → billing`), the `subscription` table, the
Polar/Stripe providers, webhooks (`/api/webhooks/polar|stripe`) and plan checks (`requirePlan()`,
`<PlanGate>`, `usePlan()`). Every module gates features on plans, so they can't depend on a module
that might be off. With this module off, nobody can change plans from the app (webhooks still
keep subscriptions current) and upgrade prompts don't link here.

The subscription belongs to the space, not a person: when ownership changes hands, the plan stays.
