// The root admin: one platform admin whose email and password come only from
// the environment (ROOT_ADMIN_EMAIL, ROOT_ADMIN_PASSWORD). Lost the password,
// or want a different one? Change the setting on your host (Netlify → Site →
// Environment variables), redeploy, sign in. No email, no database edit.
//
// How: every email sign-in for that address first brings the account in line
// with the environment, then Better Auth checks the typed password as usual.
//   - no account yet → created, email confirmed, platform admin
//   - password differs from ROOT_ADMIN_PASSWORD → replaced, and every session
//     signed out (the old password may have leaked)
//   - email not confirmed, or not admin → fixed
// Signing up with that address makes no account (and answers like any
// existing email, so the address isn't revealed): nobody can claim it first.
// Studio's two-factor rule still applies to it (grmlin.config.ts → studio).

import { PLATFORM_ADMIN } from "~grmcore/roles"
import { env } from "~grmcore/server/env.server"

/** The root admin's email, lower-cased, when both settings are there. */
export function rootAdminEmail(): string | undefined {
  const { ROOT_ADMIN_EMAIL, ROOT_ADMIN_PASSWORD } = env()
  return ROOT_ADMIN_EMAIL && ROOT_ADMIN_PASSWORD
    ? ROOT_ADMIN_EMAIL.toLowerCase()
    : undefined
}

type Account = { providerId: string; password?: string | null }
type User = { id: string; emailVerified: boolean }

/** The parts of Better Auth's hook context used here. */
type HookCtx = {
  path?: string
  body?: unknown
  context: {
    internalAdapter: {
      findUserByEmail(
        email: string,
        options: { includeAccounts: boolean }
      ): Promise<{ user: User; accounts: Account[] } | null>
      createUser(
        user: { email: string; name: string } & Record<string, unknown>,
        source: { method: string }
      ): Promise<User>
      linkAccount(account: Record<string, unknown>): Promise<unknown>
      updatePassword(userId: string, password: string): Promise<void>
      updateUser(userId: string, data: Record<string, unknown>): Promise<unknown>
      deleteUserSessions(userId: string): Promise<void>
      deleteUser(userId: string): Promise<void>
    }
    password: {
      hash: (password: string) => Promise<string>
      verify: (data: { password: string; hash: string }) => Promise<boolean>
    }
  }
}

const emailOf = (ctx: HookCtx) => {
  const email = (ctx.body as { email?: unknown } | undefined)?.email
  return typeof email === "string" ? email.trim().toLowerCase() : undefined
}

/**
 * Better Auth "before" hook: runs for sign-in and sign-up by email. A sign-up
 * with the root address answers "hide": the caller replies exactly as for any
 * existing email (auth.server.ts), so the form never reveals the admin's
 * address. No account is made either way.
 */
export async function rootAdminHook(ctx: HookCtx): Promise<"hide" | void> {
  const root = rootAdminEmail()
  if (!root || emailOf(ctx) !== root) return
  if (ctx.path === "/sign-up/email") return "hide"
  if (ctx.path === "/sign-in/email") await syncRootAdmin(ctx, root)
}

async function syncRootAdmin(ctx: HookCtx, email: string) {
  const password = env().ROOT_ADMIN_PASSWORD!
  const { internalAdapter, password: hasher } = ctx.context
  const found = await internalAdapter.findUserByEmail(email, {
    includeAccounts: true,
  })

  if (!found) {
    const user = await internalAdapter.createUser({
      email,
      name: "Admin",
      emailVerified: true,
      role: PLATFORM_ADMIN,
      adminSource: "env",
    }, { method: "admin" })
    try {
      await internalAdapter.linkAccount({
        userId: user.id,
        providerId: "credential",
        accountId: user.id,
        password: await hasher.hash(password),
      })
    } catch (error) {
      // No orphan logins (AGENTS.md rule 16).
      await internalAdapter.deleteUser(user.id).catch(() => {})
      throw error
    }
    return
  }

  const { user, accounts } = found
  const credential = accounts.find((a) => a.providerId === "credential")
  const matches = credential?.password
    ? await hasher.verify({ password, hash: credential.password })
    : false
  if (!matches) {
    const hash = await hasher.hash(password)
    if (credential) await internalAdapter.updatePassword(user.id, hash)
    else
      await internalAdapter.linkAccount({
        userId: user.id,
        providerId: "credential",
        accountId: user.id,
        password: hash,
      })
    await internalAdapter.deleteUserSessions(user.id)
  }
  const { role, adminSource } = user as {
    role?: string | null
    adminSource?: string | null
  }
  if (!user.emailVerified || role !== PLATFORM_ADMIN || adminSource !== "env")
    await internalAdapter.updateUser(user.id, {
      emailVerified: true,
      role: PLATFORM_ADMIN,
      adminSource: "env",
    })
}
