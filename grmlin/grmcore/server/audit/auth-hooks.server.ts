// ============================================================
// Better Auth → audit log: admin actions and changes to a space's people
// ============================================================
// Runs after every /api/auth/* call (auth.server.ts → hooks.after) and
// writes a line for the ones in ACTIONS that succeeded, plus any change made
// while a platform admin is logged in as someone.
// ============================================================
import { createAuthMiddleware, isAPIError } from "better-auth/api"

import { audit } from "./audit.server"

type Body = Record<string, unknown> | undefined
type Returned = Record<string, unknown> | undefined

/** Better Auth path → [audit action, what it was done to]. */
const ACTIONS: Record<
  string,
  [action: string, target: (body: Body, returned: Returned) => unknown]
> = {
  "/admin/impersonate-user": ["admin.impersonate", (b) => b?.userId],
  "/admin/stop-impersonating": ["admin.stop-impersonating", () => null],
  "/admin/set-role": ["admin.set-role", (b) => b?.userId],
  "/admin/ban-user": ["admin.ban", (b) => b?.userId],
  "/admin/unban-user": ["admin.unban", (b) => b?.userId],
  "/admin/remove-user": ["admin.remove-user", (b) => b?.userId],
  "/admin/revoke-user-sessions": ["admin.revoke-sessions", (b) => b?.userId],
  "/admin/set-user-password": ["admin.set-password", (b) => b?.userId],
  "/admin/create-user": ["admin.create-user", (b) => b?.email],
  "/admin/update-user": ["admin.update-user", (b) => b?.userId],
  "/organization/invite-member": ["member.invite", (b) => b?.email],
  "/organization/cancel-invitation": [
    "member.cancel-invite",
    (b) => b?.invitationId,
  ],
  "/organization/accept-invitation": ["member.join", (b) => b?.invitationId],
  "/organization/update-member-role": ["member.role", (b) => b?.memberId],
  "/organization/remove-member": ["member.remove", (b) => b?.memberIdOrEmail],
  "/organization/leave": ["member.leave", () => null],
  "/organization/update": ["space.update", (b) => b?.organizationId],
  "/organization/delete": ["space.delete", (b) => b?.organizationId],
  "/delete-user": ["account.delete-request", () => null],
  "/two-factor/enable": ["account.2fa-enable", () => null],
  "/two-factor/disable": ["account.2fa-disable", () => null],
}

/** Fields worth keeping from a request body (never passwords or codes). */
const KEEP = ["role", "banReason", "banExpiresIn", "email", "name", "slug"]

/** The context Better Auth passes to hooks. */
export type AuthHookContext = Parameters<
  Parameters<typeof createAuthMiddleware>[0]
>[0]

export async function auditAuthEvent(ctx: AuthHookContext) {
  const returned = ctx.context.returned as Returned
  if (!returned || isAPIError(returned) || returned instanceof Error) return
  const session = ctx.context.session as
    | {
        user: { id: string; email: string }
        session: { impersonatedBy?: string | null }
      }
    | null
    | undefined
  const body = ctx.body as Body
  const known = ACTIONS[ctx.path]
  const impersonated = Boolean(session?.session.impersonatedBy)
  if (!known && !(impersonated && ctx.method === "POST")) return

  const details: Record<string, unknown> = {}
  for (const key of KEEP)
    if (body?.[key] !== undefined) details[key] = body[key]
  const member = (returned as { member?: { organizationId?: string } }).member
  const spaceId =
    (body?.organizationId as string | undefined) ??
    member?.organizationId ??
    (returned as { organizationId?: string }).organizationId ??
    null

  await audit({
    action: known?.[0] ?? "as-user.auth",
    actor: session,
    spaceId,
    target: known ? String(known[1](body, returned) ?? "") || null : ctx.path,
    details: Object.keys(details).length ? details : undefined,
    request: ctx.request,
  })
}
