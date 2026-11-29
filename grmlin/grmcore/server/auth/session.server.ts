// ============================================================
// Session guards for /api handlers (server side)
// ============================================================
//   const session = await requireApiSession(request)
//   if (session instanceof Response) return session      // 401
//   const admin = await requireApiAdmin(request)          // 403 unless platform admin
//   export const GET = adminHandler(async ({ request }) => …)  // module api/studio/
// Platform API keys (Authorization: Bearer grm_…) pass requireApiAdmin too;
// space keys are checked by spaceHandler (grmcore/server/spaces/space.server.ts).
// ============================================================

import type { z } from "zod"

import { PLATFORM_ADMIN, TWO_FACTOR_GATE } from "~grmcore/roles"
import { readBody } from "~grmcore/server/api/respond.server"
import type { ModuleHandler } from "~grmcore/modules/api"
import {
  apiKeyFromRequest,
  apiKeySession,
  bearerToken,
  type ApiKeyRecord,
} from "~grmcore/server/api-keys/api-keys.server"
import { audit } from "~grmcore/server/audit/audit.server"
import {
  auth,
  twoFactorGate,
  type AuthSession,
} from "~grmcore/server/auth/auth.server"

/**
 * The session behind a request, read from the database. The signed cookie
 * cache can be up to 5 minutes old; skipping it means a ban, a revoked
 * session or a demotion counts on the very next API call. It costs one
 * indexed lookup, next to the membership query every space call makes anyway.
 */
export async function getSession(
  request: Request
): Promise<AuthSession | null> {
  // Also brings the admin role in line with ADMIN_EMAILS (auth.server.ts,
  // the /get-session hook).
  return auth().api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  })
}

/** The signed-in session, or a 401 JSON response to return as-is. */
export async function requireApiSession(
  request: Request
): Promise<AuthSession | Response> {
  if (bearerToken(request))
    return Response.json(
      {
        error:
          "API keys work on /api/spaces/<slug>/… (space keys) and /api/admin/… (platform keys).",
      },
      { status: 401 }
    )
  const session = await getSession(request)
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 })
  // A platform admin "logged in as" someone: every change goes in the audit log.
  if (
    (session.session as { impersonatedBy?: string | null }).impersonatedBy &&
    !["GET", "HEAD", "OPTIONS"].includes(request.method)
  )
    await audit({
      action: "as-user.request",
      actor: session,
      target: `${request.method} ${new URL(request.url).pathname}`,
      request,
    })
  return session
}

/** A platform admin (SaaS owner/dev) session or platform API key, or 401/403. */
export async function requireApiAdmin(
  request: Request
): Promise<AuthSession | Response> {
  const key = await apiKeyFromRequest(request)
  if (key instanceof Response) return key
  if (key) {
    if (key.spaceId)
      return Response.json(
        { error: "A space key only works on /api/spaces/<its slug>/…" },
        { status: 403 }
      )
    return apiKeySession(key) as unknown as AuthSession
  }
  const session = await requireApiSession(request)
  if (session instanceof Response) return session
  if ((session.user as { role?: string }).role !== PLATFORM_ADMIN) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }
  const gate = twoFactorGate(session)
  if (gate) {
    const { code, message } = TWO_FACTOR_GATE[gate]
    return Response.json({ error: message, code }, { status: 403 })
  }
  return session
}

/** The API key behind a request that passed requireApiAdmin, if it was one. */
export const isApiKeySession = (session: AuthSession) =>
  session.user.id.startsWith("apikey:")

type AdminContext = {
  request: Request
  params: Record<string, string>
  session: AuthSession
}

type AnyAdminHandler = (
  ctx: AdminContext & { body: never }
) => Response | Promise<Response>

/**
 * A Studio endpoint (app/modules/<id>/api/studio/…): platform admins and
 * platform keys. `adminHandler({ body: schema }, handler)` checks the JSON
 * body first and hands it over as `ctx.body`, as spaceHandler does.
 */
export function adminHandler(
  handler: (
    ctx: AdminContext & { body: undefined }
  ) => Response | Promise<Response>
): ModuleHandler
export function adminHandler<S extends z.ZodType>(
  options: { body: S },
  handler: (
    ctx: AdminContext & { body: z.infer<S> }
  ) => Response | Promise<Response>
): ModuleHandler
export function adminHandler(
  a: { body?: z.ZodType } | AnyAdminHandler,
  b?: AnyAdminHandler
): ModuleHandler {
  const options = typeof a === "function" ? {} : a
  const handler = typeof a === "function" ? a : b!
  const run: ModuleHandler = async (request, { params }) => {
    const session = await requireApiAdmin(request)
    if (session instanceof Response) return session
    const body = options.body
      ? await readBody(request, options.body)
      : undefined
    if (body instanceof Response) return body
    return handler({ request, params, session, body: body as never })
  }
  if (options.body) run.body = options.body
  return run
}

export type { ApiKeyRecord }
