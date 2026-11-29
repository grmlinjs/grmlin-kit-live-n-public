// ============================================================
// Client-side guards for the three signed-in areas
// ============================================================
//   /studio         → requireAdmin  platform admin (SaaS owner/dev)
//   /space/<slug>   → requireSpace  on that space's team (owner/admin/member)
//   /portal/<slug>  → requireClient a member (usually a guest) of that space
// The server enforces the same rules on every /api call; these decide where
// the browser should go.
// ============================================================

import { inFlight } from "~/lib/in-flight"
import { redirect } from "react-router"

import {
  authClient,
  getSession,
  type Session,
} from "~/features/auth/auth-client"
import { isTeamRole, PLATFORM_ADMIN } from "~/features/auth/auth-permissions"
import { publicConfig } from "~/config/public"
import { adminTwoFactorGate } from "~grmcore/roles"
import { api } from "~/lib/api"
import { setMonitoringUser } from "~/lib/monitoring"
import { rememberSpace } from "~/features/space/space-current"

/** Opens your last space (app/routes/space/space-open-page.tsx). */
export const AFTER_LOGIN_PATH = "/space"
export const LOGIN_PATH = "/login"

export type Membership = {
  id: string
  name: string
  slug: string
  logo: string | null
  role: string
  /** Effective billing plan id (free plan unless a subscription is active). */
  plan: string
}

const withRedirect = (path: string, request: Request) => {
  const url = new URL(request.url)
  return `${path}?${new URLSearchParams({ redirectTo: `${url.pathname}${url.search}` })}`
}

/** Signed in, or off to /login (and back afterwards). */
export async function requireSession(
  request: Request,
  loginPath = LOGIN_PATH,
  options?: { fresh?: boolean }
): Promise<Session> {
  const session = await getSession(options)
  if (!session) throw redirect(withRedirect(loginPath, request))
  // Error reports from here on carry the user id (never the email).
  setMonitoringUser(session.user.id)
  return session
}

/** For guest-only pages (login, signup): already signed in → into the app. */
export async function requireGuest(redirectTo = AFTER_LOGIN_PATH) {
  if (await getSession()) throw redirect(redirectTo)
}

export const isPlatformAdmin = (session: Session | null) =>
  (session?.user as { role?: string } | undefined)?.role === PLATFORM_ADMIN

/** Grmlin Studio: platform admins only, with two-factor sign-in on (production). */
export async function requireAdmin(request: Request) {
  // Fresh from the database: a code entered a moment ago must count.
  const session = await requireSession(request, "/studio/login", {
    fresh: true,
  })
  if (!isPlatformAdmin(session)) throw redirect("/studio/login?denied=1")
  const gate = adminTwoFactorGate(
    publicConfig.studio.requireTwoFactor,
    import.meta.env.PROD,
    session.user as { role?: string; twoFactorEnabled?: boolean },
    session.session as { twoFactorVerified?: boolean }
  )
  if (gate === "setup") throw redirect("/account/security?twoFactor=required")
  // Signed in with GitHub/Google: ask for the code before Studio opens.
  if (gate === "verify")
    throw redirect(withRedirect("/login/two-factor", request))
  return session
}

/** Your spaces; parallel loaders share one request (inFlight). */
export function myWorkspaces() {
  return inFlight("my-workspaces", () =>
    api<Membership[]>("/api/me/workspaces")
  )
}

/**
 * /space/<slug>: signed in and on that space's team. A guest goes to the
 * space's portal; a renamed space's old slug follows to the new one; anything
 * else goes back to /space (which picks one of yours).
 */
export async function requireSpace(request: Request, slug: string) {
  const session = await requireSession(request)
  const memberships = await myWorkspaces()
  const workspace = memberships.find((m) => m.slug === slug)
  if (!workspace) {
    const moved = await api<{ slug: string }>(
      `/api/public/workspace/${encodeURIComponent(slug)}`
    ).catch(() => null)
    if (
      moved &&
      moved.slug !== slug &&
      memberships.some((m) => m.slug === moved.slug)
    ) {
      const url = new URL(request.url)
      throw redirect(
        url.pathname.replace(`/space/${slug}`, `/space/${moved.slug}`) +
          url.search
      )
    }
    throw redirect("/space?missing=1")
  }
  if (!isTeamRole(workspace.role)) throw redirect(`/portal/${workspace.slug}`)
  rememberSpace(session.user.id, workspace.slug)
  return {
    session,
    workspace,
    workspaces: memberships.filter((m) => isTeamRole(m.role)),
  }
}

/** /portal/<slug>: signed in and a member of that workspace. */
export async function requireClient(request: Request, slug: string) {
  const session = await requireSession(request, `/portal/${slug}/login`)
  const membership = (await myWorkspaces()).find((m) => m.slug === slug)
  if (!membership) throw redirect(`/portal/${slug}/login?denied=1`)
  return { session, membership }
}
