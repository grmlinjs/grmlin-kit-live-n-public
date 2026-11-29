// /app and /app/* (the URLs before spaces had their own): the same page in
// the space /space would open. Keep this for a while for old links and
// bookmarks; delete it (and its two lines in routes.ts) when nobody needs it.
import { redirect } from "react-router"

import { SharedLoading } from "~ui/shared/shared-loading"
import { lastSpace } from "~/features/space/space-current"
import { myWorkspaces, requireSession } from "~/features/auth/auth-guards"
import { isTeamRole } from "~/features/auth/auth-permissions"
import { spacePath } from "~grmcore/modules/areas"

import type { Route } from "./+types/space-legacy-redirect"

export async function clientLoader({
  request,
  params,
}: Route.ClientLoaderArgs) {
  const session = await requireSession(request)
  const team = (await myWorkspaces()).filter((m) => isTeamRole(m.role))
  const space =
    team.find((m) => m.slug === lastSpace(session.user.id)) ?? team[0]
  const rest = params["*"] ?? ""
  if (!space) throw redirect("/space")
  // /app/onboarding was "create a space"; /app/settings was your own settings.
  if (rest === "onboarding") throw redirect("/space/new")
  if (rest === "settings") throw redirect("/account")
  throw redirect(spacePath(space.slug, rest) + new URL(request.url).search)
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export default function LegacyApp() {
  return <SharedLoading fullPage />
}
