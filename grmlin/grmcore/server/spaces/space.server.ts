// ============================================================
// Spaces on the server: find one by slug, check who's asking
// ============================================================
//   export const GET = spaceHandler({}, async ({ space, member }) => …)
//   export const POST = spaceHandler({ can: "site:publish" }, async (ctx) => …)
// The space always comes from the URL (/api/spaces/<slug>/…), never from
// hidden session state, so links, tabs and API keys all mean the same thing.
// ============================================================
import type { z } from "zod"

import { readBody } from "~grmcore/server/api/respond.server"
import { and, eq } from "drizzle-orm"

import type { ModuleHandler } from "~grmcore/modules/api"
import { db, schema } from "~neon/db.server"
import type { AuthSession } from "~grmcore/server/auth/auth.server"
import {
  apiKeyFromRequest,
  apiKeySession,
  type ApiKeyRecord,
} from "~grmcore/server/api-keys/api-keys.server"
import { requireApiSession } from "~grmcore/server/auth/session.server"

import { isTeamRole, roleCan } from "./roles.server"
import { spaceDb, type SpaceDb } from "./space-db.server"
import { findSpace, type Space } from "./slugs.server"

export { findSpace, type Space } from "./slugs.server"
export { spaceDb, type SpaceDb } from "./space-db.server"

const { member } = schema

export type SpaceContext = {
  request: Request
  params: Record<string, string>
  session: AuthSession
  space: Space
  member: { id: string; role: string }
  /** On the team (not a portal guest). */
  isTeam: boolean
  /** Does the caller's role have this permission? (grmlin.config.ts → roles) */
  can: (permission: string) => boolean
  /** Queries limited to this space (space_id added for you). */
  db: SpaceDb
  /** Set when the caller used a space API key instead of signing in. */
  apiKey: ApiKeyRecord | null
}

type Options = {
  /** Who may call it: the team (default), or any member including guests. */
  who?: "team" | "members"
  /** And their role must have this permission, e.g. "site:publish". */
  can?: string
}

const deny = (status: number, error: string) =>
  Response.json({ error }, { status })

/** Resolve the caller and the space in the URL; 401 / 404 / 403 by itself. */
export async function resolveSpace(
  request: Request,
  params: Record<string, string>,
  { who = "team", can: needs }: Options = {}
): Promise<SpaceContext | Response> {
  const key = await apiKeyFromRequest(request)
  if (key instanceof Response) return key
  if (key && !key.spaceId)
    return deny(
      403,
      "A platform key only works on /api/admin/… and /api/studio/…"
    )
  const session = key
    ? (apiKeySession(key) as unknown as AuthSession)
    : await requireApiSession(request)
  if (session instanceof Response) return session
  const space = params.slug ? await findSpace(params.slug) : null
  // Not found and not a member look the same: don't reveal which spaces exist.
  if (!space) return deny(404, "No such space")
  // A space key acts with its own role, in its own space only.
  const [m] = key
    ? key.spaceId === space.id
      ? [{ id: `apikey:${key.id}`, role: key.role }]
      : []
    : await db()
        .select({ id: member.id, role: member.role })
        .from(member)
        .where(
          and(
            eq(member.organizationId, space.id),
            eq(member.userId, session.user.id)
          )
        )
        .limit(1)
  if (!m) return deny(404, "No such space")
  const isTeam = isTeamRole(m.role)
  const can = (permission: string) => roleCan(m.role, permission)
  if (who === "team" && !isTeam)
    return deny(403, "Only the space's team can do this")
  if (needs && !can(needs))
    return deny(403, `Your role can't do this (needs ${needs})`)
  return {
    request,
    params,
    session,
    space,
    member: m,
    isTeam,
    can,
    db: spaceDb(space),
    apiKey: key,
  }
}

/**
 * An endpoint inside a space. The handler only contains the feature.
 * With `body: schema`, the JSON body is checked first (400 with the first
 * problem) and handed over as `ctx.body`; it's also what /api/openapi.json
 * documents for this endpoint.
 */
export function spaceHandler<S extends z.ZodType | undefined = undefined>(
  options: Options & { body?: S },
  handler: (
    ctx: SpaceContext & { body: S extends z.ZodType ? z.infer<S> : undefined }
  ) => Response | Promise<Response>
): ModuleHandler {
  const run: ModuleHandler = async (request, { params }) => {
    const ctx = await resolveSpace(request, params, options)
    if (ctx instanceof Response) return ctx
    const body = options.body
      ? await readBody(request, options.body)
      : undefined
    if (body instanceof Response) return body
    return handler({ ...ctx, body } as Parameters<typeof handler>[0])
  }
  if (options.body) run.body = options.body
  return run
}
