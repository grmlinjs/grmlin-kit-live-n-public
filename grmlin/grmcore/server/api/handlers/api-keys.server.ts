// API keys, managed by people (a key can't create or revoke keys):
//   GET | POST  /api/spaces/<slug>/api-keys       space keys (apikey:manage)
//   DELETE      /api/spaces/<slug>/api-keys/:id
//   GET | POST  /api/admin/api-keys               platform keys (Studio)
//   DELETE      /api/admin/api-keys/:id
import { z } from "zod"

import { OWNER } from "~grmcore/roles"
import type { ApiHandler } from "~grmcore/server/api/router.server"
import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
} from "~grmcore/server/api-keys/api-keys.server"
import { audit } from "~grmcore/server/audit/audit.server"
import {
  isApiKeySession,
  requireApiAdmin,
} from "~grmcore/server/auth/session.server"
import { isTeamRole, roleWithin } from "~grmcore/server/spaces/roles.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"
import { json, readBody } from "~grmcore/server/api/respond.server"

/** POST /api/admin/api-keys: a platform key (always role admin). */
export const platformKeyBody = z.object({
  name: z.string().trim().min(1, "Give the key a name").max(60),
  /** Omit for a key that doesn't expire. */
  expiresInDays: z.number().int().min(1).max(3650).nullish(),
})

/** POST /api/spaces/<slug>/api-keys: a space key acting with `role`. */
export const spaceKeyBody = platformKeyBody.extend({
  /** A team role below owner; default "member". */
  role: z.string().optional(),
})

const noKeys = () =>
  json({ error: "Sign in to manage API keys (a key can't manage keys)" }, 403)

export const spaceApiKeys: ApiHandler = spaceHandler(
  { can: "apikey:manage" },
  async ({ request, space, session, member, apiKey }) => {
    if (apiKey) return noKeys()
    if (request.method === "GET") return json(await listApiKeys(space.id))
    const input = await readBody(request, spaceKeyBody)
    if (input instanceof Response) return input
    const role = input.role ?? "member"
    // Keys act as a team member; never as an owner.
    if (!isTeamRole(role) || role === OWNER)
      return json({ error: `A key can't have the role "${role}"` }, 400)
    // Never more than your own rights (and the key dies if you lose them).
    if (!roleWithin(role, member.role))
      return json(
        { error: `A key can't have more rights than you: "${role}"` },
        403
      )
    const created = await createApiKey({
      ...input,
      role,
      spaceId: space.id,
      createdBy: session.user.id,
    })
    await audit({
      action: "apikey.create",
      actor: session,
      spaceId: space.id,
      target: created.key.prefix,
      details: { name: created.key.name, role },
      request,
    })
    return json(created, 201)
  }
)

export const spaceApiKey: ApiHandler = spaceHandler(
  { can: "apikey:manage" },
  async ({ request, params, space, session, apiKey }) => {
    if (apiKey) return noKeys()
    const key = await revokeApiKey(params.id!, space.id)
    if (!key) return json({ error: "Not found" }, 404)
    await audit({
      action: "apikey.revoke",
      actor: session,
      spaceId: space.id,
      target: key.prefix,
      details: { name: key.name },
      request,
    })
    return json({ ok: true })
  }
)

export const adminApiKeys: ApiHandler = async (request) => {
  const session = await requireApiAdmin(request)
  if (session instanceof Response) return session
  if (isApiKeySession(session)) return noKeys()
  if (request.method === "GET") return json(await listApiKeys(null))
  const input = await readBody(request, platformKeyBody)
  if (input instanceof Response) return input
  const created = await createApiKey({
    ...input,
    role: "admin",
    spaceId: null,
    createdBy: session.user.id,
  })
  await audit({
    action: "apikey.create",
    actor: session,
    target: created.key.prefix,
    details: { name: created.key.name, platform: true },
    request,
  })
  return json(created, 201)
}

export const adminApiKey: ApiHandler = async (request, { params }) => {
  const session = await requireApiAdmin(request)
  if (session instanceof Response) return session
  if (isApiKeySession(session)) return noKeys()
  const key = await revokeApiKey(params.id!, null)
  if (!key) return json({ error: "Not found" }, 404)
  await audit({
    action: "apikey.revoke",
    actor: session,
    target: key.prefix,
    details: { name: key.name, platform: true },
    request,
  })
  return json({ ok: true })
}
