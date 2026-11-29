import type { Membership } from "~/features/auth/auth-guards"

/** The signed-in user as sent to the browser — only what the UI needs. */
export type SessionUser = {
  id: string
  name: string
  email: string
  image: string | null
  emailVerified: boolean
  /** Two-factor sign-in (authenticator app) is on. */
  twoFactorEnabled?: boolean
}

export type AppContext = {
  user: SessionUser
  workspace: Membership
  workspaces: Membership[]
  /** Set while a platform admin is "logged in as" this user. */
  impersonatedBy: string | null
}
