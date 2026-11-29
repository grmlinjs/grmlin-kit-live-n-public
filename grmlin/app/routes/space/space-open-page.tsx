// /space: open the right space.
//   1. the one you were last in (if you're still on its team)
//   2. else your first team space
//   3. else, if you're only someone's guest, their portal
//   4. else a personal space, created now: every account has somewhere to work
import { redirect } from "react-router"

import { SharedLoading } from "~ui/shared/shared-loading"
import { lastSpace } from "~/features/space/space-current"
import { api } from "~/lib/api"
import { myWorkspaces, requireSession } from "~/features/auth/auth-guards"
import { isTeamRole } from "~/features/auth/auth-permissions"
import { spacePath } from "~grmcore/modules/areas"

import type { Route } from "./+types/space-open-page"

export const meta = () => [{ name: "robots", content: "noindex" }]

/** Where /space sends this account; makes its personal space when it has none. */
async function destination(
  user: { id: string },
  made = false
): Promise<string> {
  const memberships = await myWorkspaces()
  const team = memberships.filter((m) => isTeamRole(m.role))
  const last = lastSpace(user.id)
  const pick = team.find((m) => m.slug === last) ?? team[0]
  if (pick) return spacePath(pick.slug)
  if (memberships[0]) return `/portal/${memberships[0].slug}`
  if (made) return "/space/new"
  // The server makes it under a lock (two devices at once still get one
  // space). Null: another tab or device was first, so look again.
  const { slug } = await api<{ slug: string | null }>(
    "/api/me/personal-space",
    {
      method: "POST",
    }
  ).catch(() => ({ slug: null }))
  return slug ? spacePath(slug) : destination(user, true)
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const { user } = await requireSession(request)
  throw redirect(await destination(user))
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export default function SpaceHome() {
  return <SharedLoading fullPage />
}
