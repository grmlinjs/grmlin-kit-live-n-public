// ============================================================
// Where a platform admin's role comes from
// ============================================================
// Two ways to become a platform admin, and each can only be undone the same way:
//   "env"    an ADMIN_EMAILS address (or ROOT_ADMIN_EMAIL). Take the email out
//            of the list and the role goes at their next request.
//   "studio" made admin by hand in Studio → Users. Only Studio removes it.
// The role itself stays in Better Auth's `role` column (its admin endpoints
// read it); `admin_source` only says why it is there.
//
// Admins from before this column existed have no source yet. The first check
// labels them: on the list → "env", otherwise "studio" (so nobody loses access
// by surprise).
// ============================================================

import { eq } from "drizzle-orm"

import { PLATFORM_ADMIN } from "~grmcore/roles"
import { rootAdminEmail } from "~grmcore/server/auth/auth-root-admin.server"
import { env } from "~grmcore/server/env.server"
import { db, schema } from "~neon/db.server"

/** ADMIN_EMAILS addresses and the root admin (any case). */
export function isAdminEmail(email: string) {
  const e = email.trim().toLowerCase()
  if (e === rootAdminEmail()) return true
  return (env().ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .includes(e)
}

export type AdminSource = "env" | "studio"

export type AdminFacts = {
  role?: string | null
  adminSource?: string | null
  emailVerified: boolean
}

export type AdminChange = {
  role?: string
  adminSource: AdminSource | null
}

/**
 * What to change so the account matches the list, or null. `listed`: the
 * email is in ADMIN_EMAILS (or is the root admin's).
 */
export function adminChange(u: AdminFacts, listed: boolean): AdminChange | null {
  if (u.role !== PLATFORM_ADMIN)
    // Only a proven email earns the role (an unverified GitHub/Google address doesn't).
    return listed && u.emailVerified
      ? { role: PLATFORM_ADMIN, adminSource: "env" }
      : null
  if (!u.adminSource) return { adminSource: listed ? "env" : "studio" }
  if (u.adminSource === "env" && !listed)
    return { role: "user", adminSource: null }
  return null
}

/**
 * Brings one account in line with ADMIN_EMAILS. Costs nothing unless
 * something changes (then one update). Returns the change made, if any.
 */
export async function syncAdminSource(
  u: AdminFacts & { id: string; email: string }
): Promise<AdminChange | null> {
  const change = adminChange(u, isAdminEmail(u.email))
  if (!change) return null
  await db().update(schema.user).set(change).where(eq(schema.user.id, u.id))
  if (change.role === "user")
    console.warn(
      `[auth] ${u.id} is no longer a platform admin: their email left ADMIN_EMAILS`
    )
  return change
}
