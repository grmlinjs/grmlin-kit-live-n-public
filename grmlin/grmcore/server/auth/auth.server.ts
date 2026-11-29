// ============================================================
// Better Auth — self-hosted, users & sessions in our own Postgres (Neon)
// ============================================================
// HTTP surface: /api/auth/* (grmcore/server/api/router.server.ts) — OAuth callbacks, email
// verification links, and any client-side Better Auth calls.
// Server surface: auth().api.* from loaders/actions (see grmcore/server/auth/*.server.ts).
//
// Lazy singleton: nothing here runs until the first request that needs auth.
// ============================================================

import { betterAuth } from "better-auth"
import { and, eq, gt, sql } from "drizzle-orm"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
  isAPIError,
} from "better-auth/api"

import { rootAdminHook } from "~grmcore/server/auth/auth-root-admin.server"
import { admin, organization, twoFactor } from "better-auth/plugins"

import {
  adminTwoFactorGate,
  PLATFORM_ADMIN,
  TWO_FACTOR_GATE,
} from "~grmcore/roles"
import {
  auditAuthEvent,
  type AuthHookContext,
} from "~grmcore/server/audit/auth-hooks.server"
import {
  ac,
  betterAuthRoles,
  isTeamRole,
} from "~grmcore/server/spaces/roles.server"

import grmlinConfig from "~grmcore/current"
import { db, schema } from "~neon/db.server"
import {
  isAdminEmail,
  syncAdminSource,
} from "~grmcore/server/auth/auth-admin-source.server"
import { sendEmail } from "~grmcore/server/email/email.server"
import {
  deleteAccountTemplate,
  invitationTemplate,
  resetPasswordTemplate,
  verifyEmailTemplate,
} from "~grmcore/server/email/templates.server"
import { envVersion } from "~grmcore/env-sync"
import { env } from "~grmcore/server/env.server"
import { clientIpHeader } from "~grmcore/server/http/client-ip.server"
import { spaceSlugProblem } from "~grmcore/spaces"
import { retireSlug, slugAvailable } from "~grmcore/server/spaces/slugs.server"
import {
  assertDeletable,
  DeletionBlockedError,
  eraseAccount,
  spaceErased,
} from "~grmcore/server/privacy/privacy.server"
import { ENDED_STATUSES } from "~/features/billing/billing-plans"

/** What a platform admin must do, two-factor-wise, before using Studio. */
export const twoFactorGate = (s: { user: object; session: object }) =>
  adminTwoFactorGate(
    grmlinConfig.studio?.requireTwoFactor ?? true,
    env().NODE_ENV === "production",
    s.user as { role?: string | null; twoFactorEnabled?: boolean | null },
    s.session as { twoFactorVerified?: boolean | null }
  )

/** Sign-ins where Better Auth's two-factor plugin asks for the code. */
const CODE_CHECKED_SIGN_IN = new Set([
  "/sign-in/email",
  "/sign-in/username",
  "/sign-in/phone-number",
])

/**
 * Did the sign-in that's creating this session pass a two-factor code?
 * Yes after /two-factor/verify-* (including turning 2FA on), and after a
 * password sign-in of a 2FA account (the plugin only lets that through with a
 * code or a trusted device). No for GitHub/Google, magic links, "log in as".
 */
const passedCode = (path: string | undefined, twoFactorEnabled: boolean) =>
  Boolean(
    path &&
    (path.startsWith("/two-factor/") ||
      (twoFactorEnabled && CODE_CHECKED_SIGN_IN.has(path)))
  )

/** People (team + guests) per space. */
export const MAX_MEMBERS = grmlinConfig.spaces?.maxMembers ?? 1000

/** Providers listed in grmlin.config whose keys are set. */
function socialProviders() {
  const wanted = new Set(grmlinConfig.modules.auth.providers)
  const e = env()
  return {
    ...(wanted.has("github") && e.GITHUB_CLIENT_ID && e.GITHUB_CLIENT_SECRET
      ? {
          github: {
            clientId: e.GITHUB_CLIENT_ID,
            clientSecret: e.GITHUB_CLIENT_SECRET,
          },
        }
      : {}),
    ...(wanted.has("google") && e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: e.GOOGLE_CLIENT_ID,
            clientSecret: e.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
  }
}

/** Throws a 400 Better Auth shows to the user when a space slug isn't allowed. */
async function assertSpaceSlug(slug: string | undefined, spaceId?: string) {
  const problem = spaceSlugProblem(slug ?? "")
  if (problem) throw new APIError("BAD_REQUEST", { message: problem })
  if (!(await slugAvailable(slug!, spaceId)))
    throw new APIError("BAD_REQUEST", {
      message: "That address is taken",
      code: "SLUG_TAKEN",
    })
}

/**
 * With sign-ups closed (grmlin.config → modules.auth.signup: false), who may
 * still get a new account: someone with a pending invitation, an
 * ADMIN_EMAILS address, or a user a platform admin creates in Studio. Runs
 * for every way in (email, GitHub, Google), so no provider is a side door.
 */
async function mayCreateAccount(email: string, path: string | undefined) {
  if (grmlinConfig.modules.auth.signup) return true
  if (path === "/admin/create-user" || isAdminEmail(email)) return true
  const [invited] = await db()
    .select({ id: schema.invitation.id })
    .from(schema.invitation)
    .where(
      and(
        eq(sql`lower(${schema.invitation.email})`, email.toLowerCase()),
        eq(schema.invitation.status, "pending"),
        gt(schema.invitation.expiresAt, new Date())
      )
    )
    .limit(1)
  return Boolean(invited)
}

/** A 400 that says what to do first, when an account can't be deleted yet. */
async function deletableOr400(userId: string) {
  try {
    await assertDeletable(userId)
  } catch (error) {
    if (error instanceof DeletionBlockedError)
      throw new APIError("BAD_REQUEST", {
        code: "DELETION_BLOCKED",
        message: error.message,
      })
    throw error
  }
}

const emailOf = (ctx: { body?: unknown }) =>
  String((ctx.body as { email?: unknown } | undefined)?.email ?? "")
    .trim()
    .toLowerCase()

/**
 * Better Auth's answer to a sign-up with an email that already exists: a
 * made-up user and no session (it still hashes the password, so the time
 * matches too). Used wherever a sign-up makes no account.
 */
/**
 * Studio → Users → "Make admin" / "Remove admin" (Better Auth's set-role):
 * records why the account is (or isn't) an admin. Made by hand → "studio",
 * which only Studio takes away; an ADMIN_EMAILS address stays "env".
 */
async function recordStudioRole(ctx: {
  path?: string
  body?: unknown
  context: { returned?: unknown }
}) {
  if (ctx.path !== "/admin/set-role") return
  const r = ctx.context.returned
  if (!r || isAPIError(r) || r instanceof Error) return
  const { userId, role } = ctx.body as { userId: string; role: string }
  const [u] = await db()
    .select({ email: schema.user.email })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1)
  if (!u) return
  await db()
    .update(schema.user)
    .set({
      adminSource:
        role !== PLATFORM_ADMIN ? null : isAdminEmail(u.email) ? "env" : "studio",
    })
    .where(eq(schema.user.id, userId))
}

async function quietSignUp(ctx: {
  body?: unknown
  json: (v: unknown) => unknown
  context: {
    password: { hash: (p: string) => Promise<string> }
    generateId?: (o: { model: string }) => string | false
  }
}) {
  const body = (ctx.body ?? {}) as {
    name?: unknown
    password?: unknown
    image?: unknown
  }
  await ctx.context.password.hash(String(body.password ?? ""))
  const now = new Date()
  return ctx.json({
    token: null,
    user: {
      id: ctx.context.generateId?.({ model: "user" }) || crypto.randomUUID(),
      name: String(body.name ?? ""),
      email: emailOf(ctx),
      emailVerified: false,
      image: typeof body.image === "string" ? body.image : null,
      createdAt: now,
      updatedAt: now,
      // The plugins' fields, as Better Auth's own reply carries them
      // (admin: role and ban; two-factor), so the two replies match.
      twoFactorEnabled: false,
      role: null,
      banned: false,
      banReason: null,
      banExpires: null,
    },
  })
}

/** Every password-reset request takes at least this long (ms): enough to cover sending the email. */
export const RESET_FLOOR_MS = 1500
const resetStarted = new WeakMap<Request, number>()

/** How long to hold a reset reply so it takes RESET_FLOOR_MS in all. */
export function resetDelay(started: number | undefined, now: number) {
  return started === undefined ? 0 : Math.max(0, RESET_FLOOR_MS - (now - started))
}

/** Better Auth endpoints that list every member of a space. */
const MEMBER_LISTS = new Set([
  "/organization/get-full-organization",
  "/organization/list-members",
])

/** 403 when the caller's role in the space asked for is a portal (guest) role. */
async function refuseGuests(ctx: Parameters<typeof getSessionFromCtx>[0]) {
  const s = await getSessionFromCtx(ctx).catch(() => null)
  if (!s) return // Better Auth answers 401 itself
  const q = (ctx.query ?? {}) as {
    organizationId?: string
    organizationSlug?: string
  }
  let orgId =
    q.organizationId ??
    (s.session as { activeOrganizationId?: string | null })
      .activeOrganizationId ??
    undefined
  if (q.organizationSlug) {
    const [org] = await db()
      .select({ id: schema.organization.id })
      .from(schema.organization)
      .where(eq(schema.organization.slug, q.organizationSlug))
      .limit(1)
    orgId = org?.id
  }
  if (!orgId) return
  const [m] = await db()
    .select({ role: schema.member.role })
    .from(schema.member)
    .where(
      and(
        eq(schema.member.organizationId, orgId),
        eq(schema.member.userId, s.user.id)
      )
    )
    .limit(1)
  if (m && !isTeamRole(m.role))
    throw new APIError("FORBIDDEN", {
      code: "TEAM_ONLY",
      message: "Only the team can see the member list.",
    })
}

/** Error code the login page recognises (?error=signups_closed after OAuth). */
export const SIGNUPS_CLOSED = "signups_closed"

function createAuth() {
  const e = env()
  return betterAuth({
    appName: grmlinConfig.name,
    baseURL: e.APP_URL,
    basePath: "/api/auth",
    // Development: also trust whatever localhost port the dev server is on
    // (e.g. 5174 when 5173 is busy). Production trusts APP_URL only.
    trustedOrigins: (request) => {
      const origin = request?.headers.get("origin")
      return e.NODE_ENV !== "production" &&
        origin &&
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
        ? [origin]
        : []
    },
    secret: e.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db(), { provider: "pg", schema }),

    emailAndPassword: {
      enabled: true,
      // Sign-up stays on here: with modules.auth.signup off, invited people
      // must still be able to make an account. The user create hook decides
      // (mayCreateAccount), for email and GitHub/Google alike.
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail(resetPasswordTemplate(user.email, url))
      },
    },

    emailVerification: {
      sendOnSignUp: true,
      // An unverified user who tries to log in gets a fresh link.
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendEmail(verifyEmailTemplate(user.email, url))
      },
    },

    socialProviders: socialProviders(),

    user: {
      // "Delete my account" (Account → Your data). Always by emailed link: it
      // proves the inbox (a stolen session alone can't delete), and works
      // for GitHub/Google accounts with no password. The clean-up itself is
      // databaseHooks.user.delete below, so Studio's remove-user does it too.
      deleteUser: {
        enabled: true,
        sendDeleteAccountVerification: async ({ user, url }) => {
          await deletableOr400(user.id)
          await sendEmail(deleteAccountTemplate(user.email, url))
        },
        // Checked again when the link is opened: things may have changed.
        beforeDelete: async (user) => deletableOr400(user.id),
      },
      additionalFields: {
        // Why a platform admin is one: "env" or "studio"
        // (auth-admin-source.server.ts). Never set by the user.
        adminSource: {
          type: "string",
          required: false,
          input: false,
        },
      },
    },

    account: {
      // Same email on GitHub/Google → link to the existing account, but only
      // when the provider says it has verified that email. (No
      // trustedProviders: trusting a provider would link on an email it
      // never checked, and let someone take over the account that owns it.)
      accountLinking: { enabled: true },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24, // refresh expiry at most once a day
      // Signed session snapshot in a cookie: most requests skip the DB lookup.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
      additionalFields: {
        // Set when this session passed a two-factor code (see passedCode).
        // Studio wants it in production; the user can't set it themselves.
        twoFactorVerified: {
          type: "boolean",
          defaultValue: false,
          required: false,
          input: false,
        },
      },
    },

    plugins: [
      // Two-factor sign-in with an authenticator app (+ backup codes).
      // Required for platform admins in production (grmlin.config.ts → studio).
      twoFactor({ issuer: grmlinConfig.name }),
      // Platform roles, banning, and "log in as" (impersonation) for Studio.
      admin({
        defaultRole: "user",
        adminRoles: [PLATFORM_ADMIN],
        impersonationSessionDuration: 60 * 60, // 1 hour
      }),
      // Tenancy: workspaces, members with roles, invitations.
      organization({
        // grmlin.config.ts → roles, so Better Auth's own endpoints follow them.
        ac,
        roles: betterAuthRoles,
        // Team + guests per space (grmlin.config.ts → spaces.maxMembers). Also
        // how many members getFullOrganization returns, so the Team page sees everyone.
        membershipLimit: MAX_MEMBERS,
        // Spaces live at /space/<slug>: enforce the slug rules on the server,
        // and keep a renamed space's old slug redirecting (space_slug table).
        organizationHooks: {
          beforeCreateOrganization: async ({ organization: o }) => {
            await assertSpaceSlug(o.slug)
          },
          // A space that still pays can't be deleted: the provider would keep
          // charging for a space that's gone. Cancel first (Billing page).
          beforeDeleteOrganization: async ({ organization: o }) => {
            const [sub] = await db()
              .select({
                status: schema.subscription.status,
                cancelAtPeriodEnd: schema.subscription.cancelAtPeriodEnd,
              })
              .from(schema.subscription)
              .where(eq(schema.subscription.spaceId, o.id))
              .limit(1)
            if (
              sub &&
              !ENDED_STATUSES.has(sub.status) &&
              !sub.cancelAtPeriodEnd
            )
              throw new APIError("BAD_REQUEST", {
                code: "SPACE_STILL_PAYS",
                message: `${o.name} still pays for a plan. Cancel the plan on its Billing page first.`,
              })
          },
          // Rows cascade; modules clean what lives outside the database.
          afterDeleteOrganization: async ({ organization: o }) => {
            await spaceErased(o.id)
          },
          beforeUpdateOrganization: async ({ organization: o, member: m }) => {
            if (o.slug === undefined) return
            const [current] = await db()
              .select({ slug: schema.organization.slug })
              .from(schema.organization)
              .where(eq(schema.organization.id, m.organizationId))
              .limit(1)
            if (!current || current.slug === o.slug) return
            await assertSpaceSlug(o.slug, m.organizationId)
            await retireSlug(m.organizationId, current.slug)
          },
        },
        creatorRole: "owner",
        invitationExpiresIn: 7 * 24 * 60 * 60, // 7 days
        sendInvitationEmail: async ({
          id,
          email,
          role,
          organization,
          inviter,
        }) => {
          const url = `${e.APP_URL}/invite/${id}`
          await sendEmail(
            invitationTemplate(
              email,
              url,
              organization.name,
              inviter.user.name,
              !isTeamRole(role)
            )
          )
        },
      }),
    ],

    // Audit log: admin actions, changes to a space's people, anything done
    // while logged in as someone (grmcore/server/audit/auth-hooks.server.ts).
    hooks: {
      // Studio's admin endpoints need two-factor sign-in (production).
      before: createAuthMiddleware(async (ctx) => {
        // The root admin (ROOT_ADMIN_EMAIL / ROOT_ADMIN_PASSWORD): brought in
        // line with the environment before its sign-in is checked.
        // Sign-up that won't make an account (the root admin's address, or
        // closed sign-ups without an invitation) answers exactly like Better
        // Auth's reply for an email that already exists, so the form never
        // tells an outsider which addresses have accounts.
        if (ctx.path === "/request-password-reset" && ctx.request)
          resetStarted.set(ctx.request, Date.now())
        if ((await rootAdminHook(ctx)) === "hide") return quietSignUp(ctx)
        if (
          ctx.path === "/sign-up/email" &&
          !grmlinConfig.modules.auth.signup &&
          !(await mayCreateAccount(emailOf(ctx), ctx.path))
        )
          return quietSignUp(ctx)
        // Portal guests see their portal, not the team: the whole member list
        // (names and emails of everyone, other clients included) is for team
        // roles only. Better Auth itself only checks membership.
        if (MEMBER_LISTS.has(ctx.path)) await refuseGuests(ctx)
        if (!ctx.path.startsWith("/admin/")) return
        // An ADMIN_EMAILS admin can't be removed in Studio: the list would
        // make them admin again at their next request. Say where to change it.
        if (ctx.path === "/admin/set-role") {
          const body = ctx.body as { userId?: unknown; role?: unknown }
          if (body?.role !== PLATFORM_ADMIN && typeof body?.userId === "string") {
            const target = await ctx.context.internalAdapter.findUserById(
              body.userId
            )
            if (target && isAdminEmail(target.email))
              throw new APIError("BAD_REQUEST", {
                code: "ADMIN_FROM_ENV",
                message:
                  "This admin comes from ADMIN_EMAILS (or ROOT_ADMIN_EMAIL). Take their email out of that setting to remove them.",
              })
          }
        }
        // Studio removing a user: same "may they go?" check as deleting your
        // own account, before Better Auth touches anything. Only for a real
        // admin; anyone else gets the endpoint's own 403.
        if (ctx.path === "/admin/remove-user") {
          const s = await getSessionFromCtx(ctx).catch(() => null)
          const userId = (ctx.body as { userId?: unknown } | undefined)?.userId
          if (s?.user.role === PLATFORM_ADMIN && typeof userId === "string")
            await deletableOr400(userId)
        }
        // Hooks run before the endpoint has loaded the session. Skip the
        // cookie cache: a code entered a minute ago must count.
        const s = await getSessionFromCtx(ctx, {
          disableCookieCache: true,
        }).catch(() => null)
        // An email taken out of ADMIN_EMAILS loses the role here too: the
        // cookie cache could still say "admin" for a few minutes.
        if (s && (await syncAdminSource(s.user))?.role === "user")
          throw new APIError("FORBIDDEN", { message: "Forbidden" })
        const gate = s ? twoFactorGate(s) : null
        if (gate) throw new APIError("FORBIDDEN", { ...TWO_FACTOR_GATE[gate] })
      }),
      after: createAuthMiddleware(async (ctx) => {
        await markCodeOnExistingSession(ctx)
        await recordStudioRole(ctx)
        // A fresh session read (every /api call, Studio's guard): an email
        // taken out of ADMIN_EMAILS stops being an admin right here, and the
        // reply already says so. Cached reads are skipped: they'd be stale.
        if (
          ctx.path === "/get-session" &&
          (ctx.query as { disableCookieCache?: unknown } | undefined)
            ?.disableCookieCache
        ) {
          const r = ctx.context.returned as {
            user?: Parameters<typeof syncAdminSource>[0]
          } | null
          if (r?.user) {
            const change = await syncAdminSource(r.user)
            if (change) Object.assign(r.user, change)
          }
        }
        await auditAuthEvent(ctx)
        // A reset for a known email sends mail first; one for an unknown
        // email doesn't. Same minimum time for both, so the timing doesn't
        // tell (rule 15: the same answer for both).
        if (ctx.path === "/request-password-reset" && ctx.request) {
          const wait = resetDelay(resetStarted.get(ctx.request), Date.now())
          if (wait > 0) await new Promise((ok) => setTimeout(ok, wait))
        }
      }),
    },

    databaseHooks: {
      user: {
        create: {
          // ctx is missing for internal calls (seed scripts): those may.
          // A 403 here: email sign-up answers with its generic "check your
          // email" (no account made, nothing revealed); GitHub/Google go
          // to /login?error=signups_closed.
          before: async (user, ctx) => {
            // An email no one has proved yet (an unverified GitHub or Google
            // address) earns nothing on its own: no admin role, no way round
            // closed sign-ups. Email sign-up is the exception: that account
            // can't sign in until the emailed link proves the address.
            const proven =
              Boolean(user.emailVerified) ||
              ctx?.path === "/sign-up/email" ||
              ctx?.path === "/admin/create-user"
            if (
              ctx &&
              (!proven || !(await mayCreateAccount(user.email, ctx.path))) &&
              !grmlinConfig.modules.auth.signup
            )
              throw new APIError("FORBIDDEN", {
                code: SIGNUPS_CLOSED,
                message:
                  "Sign-ups are closed. You need an invitation to create an account.",
              })
            return {
              data: {
                ...user,
                ...(user.emailVerified && isAdminEmail(user.email)
                  ? { role: PLATFORM_ADMIN, adminSource: "env" }
                  : { role: "user", adminSource: null }),
              },
            }
          },
        },
        // Every way a user is deleted (their own emailed link, Studio's
        // remove-user) runs this right before the user row goes: the GDPR
        // clean-up in grmcore/server/privacy. The "may they go?" check ran
        // earlier (deletableOr400), before sessions and sign-ins were removed.
        delete: {
          before: async (user) => {
            await eraseAccount(user.id)
          },
        },
      },
      session: {
        create: {
          before: async (session, ctx) => {
            const u = ctx
              ? await ctx.context.internalAdapter.findUserById(session.userId)
              : null
            const enabled = Boolean(
              (u as { twoFactorEnabled?: boolean | null } | null)
                ?.twoFactorEnabled
            )
            return {
              data: {
                ...session,
                twoFactorVerified: passedCode(ctx?.path, enabled),
              },
            }
          },
          // Each sign-in brings the role in line with ADMIN_EMAILS: added
          // later → admin; taken out → not (auth-admin-source.server.ts).
          after: async (session, ctx) => {
            if (!ctx) return
            const u = await ctx.context.internalAdapter.findUserById(
              session.userId
            )
            if (u) await syncAdminSource(u)
          },
        },
      },
    },

    // Production only. Counts live in the database (table rate_limit), so
    // they hold across serverless instances and cold starts; memory wouldn't.
    rateLimit: {
      enabled: e.NODE_ENV === "production",
      storage: "database",
      window: 60,
      max: 100,
      // Per IP, per minute, on the endpoints people brute-force or spam.
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 5 },
        "/request-password-reset": { window: 60, max: 3 },
        "/send-verification-email": { window: 60, max: 3 },
        "/organization/invite-member": { window: 60, max: 20 },
      },
    },

    advanced: {
      useSecureCookies: e.APP_URL.startsWith("https://"),
      // The client IP for rate limits: only the header the host sets itself
      // (grmcore/server/http/client-ip.server.ts); any other can be forged.
      ipAddress: { ipAddressHeaders: [clientIpHeader()] },
    },
  })
}

/**
 * A code entered while already signed in (Studio asking a GitHub/Google
 * sign-in for its code): mark this session as having passed one. A code at
 * sign-in creates a new session instead, marked by the create hook.
 */
async function markCodeOnExistingSession(ctx: AuthHookContext) {
  if (!ctx.path.startsWith("/two-factor/verify-")) return
  if (ctx.context.returned instanceof Error) return
  if (ctx.context.newSession) return
  const s = await getSessionFromCtx(ctx, { disableCookieCache: true }).catch(
    () => null
  )
  if (s && !(s.session as { twoFactorVerified?: boolean }).twoFactorVerified)
    await ctx.context.internalAdapter.updateSession(s.session.token, {
      twoFactorVerified: true,
    })
}

export type Auth = ReturnType<typeof createAuth>
export type AuthSession = NonNullable<
  Awaited<ReturnType<Auth["api"]["getSession"]>>
>
export type AuthUser = AuthSession["user"]

let instance: { auth: Auth; version: number } | undefined

/** Better Auth, rebuilt when the env changes (dev: edited via Studio or .env.local). */
export function auth(): Auth {
  if (!instance || instance.version !== envVersion()) {
    instance = { auth: createAuth(), version: envVersion() }
  }
  return instance.auth
}
