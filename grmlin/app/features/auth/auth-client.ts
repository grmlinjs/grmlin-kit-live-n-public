// Better Auth browser client. Talks to /api/auth/* on the same origin, which
// is a function (mode "spa") or a resource route (mode "ssr").
import { inFlight } from "~/lib/in-flight"
import {
  adminClient,
  organizationClient,
  twoFactorClient,
} from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

function create() {
  return createAuthClient({
    plugins: [
      adminClient(), // Role checks use grmlin.config.ts → roles (permissions.ts);
      // the server enforces them.
      organizationClient(),
      // Sign-in answers { twoFactorRedirect } for accounts with 2FA;
      // features/auth/auth-actions.ts sends them to /login/two-factor.
      twoFactorClient(),
    ],
  })
}

let client: ReturnType<typeof create> | undefined

/** Created lazily: only ever called from client loaders/actions/components. */
export function authClient() {
  client ??= create()
  return client
}

export type Session = NonNullable<
  Awaited<ReturnType<ReturnType<typeof authClient>["getSession"]>>["data"]
>
export type AuthUser = Session["user"]

/**
 * The signed-in session, or null when signed out. One request to
 * /api/auth/get-session, answered from a signed cookie (up to 5 minutes old)
 * unless `fresh`. A network hiccup is not "signed out": it's retried once,
 * then thrown (an error page beats a surprise trip to /login).
 */
export function getSession({ fresh = false }: { fresh?: boolean } = {}) {
  // The layout's and the page's loaders ask at the same time: one request.
  return inFlight(`session:${fresh}`, () => readSession(fresh))
}

async function readSession(fresh: boolean) {
  for (let attempt = 0; ; attempt++) {
    const { data, error } = await authClient().getSession(
      fresh ? { query: { disableCookieCache: true } } : undefined
    )
    if (!error) return data
    // Better Auth reports a failed fetch with no HTTP status.
    const offline = !error.status
    if (!offline) return null
    if (attempt > 0) throw new Error("Can't reach the server. Try again.")
    await new Promise((r) => setTimeout(r, 300))
  }
}
