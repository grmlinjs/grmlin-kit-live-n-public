// The current space, for any page under /space/<slug>/ (core and modules).
//   const { workspace, user, can } = useSpace()
//   {can("site:publish") && <PublishButton />}
// It comes from the space layout's loader (app/routes/space/space-layout.tsx).
import { useRouteLoaderData } from "react-router"

import type { AppContext } from "~/features/space/space-types"
import { roleCan } from "~/features/auth/auth-permissions"

export const SPACE_LAYOUT_ID = "routes/space/space-layout"

export function useSpace(): AppContext & {
  /** Does your role here have this permission? (grmlin.config.ts → roles) */
  can: (permission: string) => boolean
} {
  const context = useRouteLoaderData(SPACE_LAYOUT_ID) as AppContext | undefined
  if (!context) throw new Error("useSpace() only works on /space/<slug>/ pages")
  const role = context.workspace.role
  return { ...context, can: (permission) => roleCan(role, permission) }
}

// One per account: on a shared browser, or while a platform admin is
// "logged in as" someone, one person's last space never steers another's.
// (It's only a hint: every space page checks membership anyway.)
const lastSpaceKey = (userId: string) => `grmlin-last-space:${userId}`

/** Remember the space you were in, so /space opens it next time. */
export function rememberSpace(userId: string, slug: string) {
  try {
    localStorage.setItem(lastSpaceKey(userId), slug)
  } catch {
    // storage unavailable: /space falls back to your first space
  }
}

/** The space this account was in last, if remembered. */
export function lastSpace(userId: string): string | null {
  try {
    return localStorage.getItem(lastSpaceKey(userId))
  } catch {
    return null
  }
}
