// ============================================================
// API keys: create, check, list, revoke
// ============================================================
// A request with `Authorization: Bearer grm_…` is checked here instead of a
// session cookie (spaceHandler and requireApiAdmin do it for you):
//   space key    → /api/spaces/<its slug>/…, acting with its role
//   platform key → /api/admin/… and /api/studio/…
// Tokens are random, shown once, and stored only as a SHA-256 hash, so a
// database leak doesn't leak working keys. Keys can't manage keys.
//
// A key is only as good as the person who made it: once they leave the
// space, lose the rights the key has, are banned, or stop being a platform
// admin, the key stops working (checked on every request).
//
// Each key gets grmlin.config.ts → apiKeys.requestsPerMinute (default 120);
// more get 429 with Retry-After. Every change made with a key (anything but
// GET/HEAD/OPTIONS) goes in the audit log, under the key's name.
// ============================================================
import { and, desc, eq, isNull, sql } from "drizzle-orm"

import grmlinConfig from "~grmcore/current"
import { PLATFORM_ADMIN } from "~grmcore/roles"
import { audit } from "~grmcore/server/audit/audit.server"
import { db, schema } from "~neon/db.server"
import { env } from "~grmcore/server/env.server"
import { roleCan, roleWithin } from "~grmcore/server/spaces/roles.server"

const { apiKey, apiKeyRate, member, user } = schema

const READS = ["GET", "HEAD", "OPTIONS"]

export const API_KEY_PREFIX = "grm_"

export type ApiKeyRecord = {
  id: string
  name: string
  prefix: string
  role: string
  spaceId: string | null
  createdAt: Date
  lastUsedAt: Date | null
  expiresAt: Date | null
}

const ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  // 62 chars; the tiny modulo bias doesn't matter at 32 chars (~190 bits).
  const body = Array.from(bytes, (b) => ALPHABET[b % 62]).join("")
  const kind = env().NODE_ENV === "production" ? "live" : "test"
  return `${API_KEY_PREFIX}${kind}_${body}`
}

async function sha256(token: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  )
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("")
}

const columns = {
  id: apiKey.id,
  name: apiKey.name,
  prefix: apiKey.prefix,
  role: apiKey.role,
  spaceId: apiKey.spaceId,
  createdAt: apiKey.createdAt,
  lastUsedAt: apiKey.lastUsedAt,
  expiresAt: apiKey.expiresAt,
}

/** A new key. The token is returned once and never stored. */
export async function createApiKey(input: {
  name: string
  role: string
  spaceId: string | null
  createdBy: string
  expiresInDays?: number | null
}): Promise<{ key: ApiKeyRecord; token: string }> {
  const token = randomToken()
  const [key] = await db()
    .insert(apiKey)
    .values({
      id: crypto.randomUUID(),
      name: input.name,
      prefix: token.slice(0, API_KEY_PREFIX.length + 9),
      hash: await sha256(token),
      spaceId: input.spaceId,
      role: input.role,
      createdBy: input.createdBy,
      expiresAt: input.expiresInDays
        ? new Date(Date.now() + input.expiresInDays * 864e5)
        : null,
    })
    .returning(columns)
  return { key: key!, token }
}

/** Live (not revoked) keys of a space, or the platform's (spaceId null). */
export function listApiKeys(spaceId: string | null) {
  return db()
    .select(columns)
    .from(apiKey)
    .where(
      and(
        spaceId ? eq(apiKey.spaceId, spaceId) : isNull(apiKey.spaceId),
        isNull(apiKey.revokedAt)
      )
    )
    .orderBy(desc(apiKey.createdAt))
}

/** Revoke a key of this space (or a platform key). Returns it, or undefined. */
export async function revokeApiKey(id: string, spaceId: string | null) {
  const [key] = await db()
    .update(apiKey)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(apiKey.id, id),
        spaceId ? eq(apiKey.spaceId, spaceId) : isNull(apiKey.spaceId),
        isNull(apiKey.revokedAt)
      )
    )
    .returning(columns)
  return key
}

/** The token in `Authorization: Bearer grm_…`, if any. */
export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") ?? ""
  const match = /^Bearer\s+(grm_\S+)$/i.exec(header)
  return match ? match[1]! : null
}

/**
 * The key behind this request: null when there's no API key header, or a
 * Response to return as-is: 401 (unknown, revoked, expired, its creator
 * lost access) or 429 (over its rate limit).
 *   const key = await apiKeyFromRequest(request)
 *   if (key instanceof Response) return key
 */
export async function apiKeyFromRequest(
  request: Request
): Promise<ApiKeyRecord | Response | null> {
  const token = bearerToken(request)
  if (!token) return null
  const [row] = await db()
    .select({
      ...columns,
      revokedAt: apiKey.revokedAt,
      creatorRole: user.role,
      creatorBanned: user.banned,
      creatorSpaceRole: member.role,
    })
    .from(apiKey)
    .leftJoin(user, eq(user.id, apiKey.createdBy))
    .leftJoin(
      member,
      and(
        eq(member.userId, apiKey.createdBy),
        eq(member.organizationId, apiKey.spaceId)
      )
    )
    .where(eq(apiKey.hash, await sha256(token)))
    .limit(1)
  if (!row || row.revokedAt || (row.expiresAt && row.expiresAt < new Date()))
    return invalidKey()
  const { revokedAt, creatorRole, creatorBanned, creatorSpaceRole, ...key } =
    row
  if (!creatorStillAllowed(key, creatorRole, creatorBanned, creatorSpaceRole))
    return invalidKey()

  const { count, windowStart } = await countRequest(key.id)
  const limit = requestsPerMinute()
  if (count > limit) {
    const retryAfter = Math.max(
      1,
      Math.ceil((windowStart.getTime() + 60_000 - Date.now()) / 1000)
    )
    return Response.json(
      { error: `Too many requests: this key may make ${limit} a minute` },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
          "RateLimit-Limit": String(limit),
          "RateLimit-Remaining": "0",
        },
      }
    )
  }
  // "Last used": once per key per minute, on its first request of the minute.
  if (count === 1)
    await db()
      .update(apiKey)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiKey.id, key.id))
  if (!READS.includes(request.method))
    await audit({
      action: "apikey.request",
      actor: apiKeySession(key),
      spaceId: key.spaceId,
      target: `${request.method} ${new URL(request.url).pathname}`,
      request,
    })
  return key
}

const requestsPerMinute = () => grmlinConfig.apiKeys?.requestsPerMinute ?? 120

/**
 * One more request for this key in the current minute (a fixed window),
 * counted in one atomic upsert so parallel requests can't both slip under.
 */
async function countRequest(keyId: string) {
  const windowStart = new Date(Math.floor(Date.now() / 60_000) * 60_000)
  const [row] = await db()
    .insert(apiKeyRate)
    .values({ keyId, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: apiKeyRate.keyId,
      set: {
        count: sql`case when ${apiKeyRate.windowStart} = excluded.window_start then ${apiKeyRate.count} + 1 else 1 end`,
        windowStart: sql`excluded.window_start`,
      },
    })
    .returning({ count: apiKeyRate.count })
  return { count: row?.count ?? 1, windowStart }
}

/** Does the key's creator still have what the key does? */
function creatorStillAllowed(
  key: ApiKeyRecord,
  creatorRole: string | null,
  banned: boolean | null,
  spaceRole: string | null
) {
  if (banned) return false
  if (!key.spaceId) return creatorRole === PLATFORM_ADMIN
  return (
    roleCan(spaceRole ?? undefined, "apikey:manage") &&
    roleWithin(key.role, spaceRole ?? undefined)
  )
}

export const invalidKey = () =>
  Response.json(
    { error: "Invalid, revoked or expired API key" },
    { status: 401 }
  )

/**
 * Who the key acts as, shaped like a session so handlers don't care. The id
 * is not a user's: it's "apikey:<id>", and the audit log shows the key name.
 */
export function apiKeySession(key: ApiKeyRecord) {
  return {
    user: {
      id: `apikey:${key.id}`,
      email: `API key "${key.name}" (${key.prefix}…)`,
      name: key.name,
      role: key.spaceId ? "user" : "admin",
      emailVerified: true,
      image: null,
      createdAt: key.createdAt,
      updatedAt: key.createdAt,
    },
    session: {
      id: `apikey:${key.id}`,
      userId: `apikey:${key.id}`,
      impersonatedBy: null,
      expiresAt: key.expiresAt ?? new Date(Date.now() + 864e5),
      token: "",
      createdAt: key.createdAt,
      updatedAt: key.createdAt,
    },
  }
}
