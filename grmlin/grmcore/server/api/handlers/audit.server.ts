// GET /api/admin/audit?q=&before=<id> → the audit log, newest first (platform admins).
import { inArray } from "drizzle-orm"

import { db, schema } from "~neon/db.server"
import { listAudit } from "~grmcore/server/audit/audit.server"
import { requireApiAdmin } from "~grmcore/server/auth/session.server"

export async function adminAudit(request: Request) {
  const admin = await requireApiAdmin(request)
  if (admin instanceof Response) return admin
  const url = new URL(request.url)
  const rows = await listAudit({
    q: url.searchParams.get("q")?.trim() || undefined,
    before: url.searchParams.get("before") || undefined,
  })
  // Names for the ids in these rows (people and spaces may be gone since).
  const userIds = [
    ...new Set(rows.map((r) => r.impersonatorId).filter(Boolean)),
  ] as string[]
  const spaceIds = [
    ...new Set(rows.map((r) => r.spaceId).filter(Boolean)),
  ] as string[]
  const [users, spaces] = await Promise.all([
    userIds.length
      ? db()
          .select({ id: schema.user.id, email: schema.user.email })
          .from(schema.user)
          .where(inArray(schema.user.id, userIds))
      : [],
    spaceIds.length
      ? db()
          .select({
            id: schema.organization.id,
            slug: schema.organization.slug,
          })
          .from(schema.organization)
          .where(inArray(schema.organization.id, spaceIds))
      : [],
  ])
  const email = new Map(users.map((u) => [u.id, u.email]))
  const slug = new Map(spaces.map((s) => [s.id, s.slug]))
  return Response.json(
    rows.map((r) => ({
      ...r,
      impersonatorEmail: r.impersonatorId
        ? (email.get(r.impersonatorId) ?? r.impersonatorId)
        : null,
      spaceSlug: r.spaceId ? (slug.get(r.spaceId) ?? null) : null,
    }))
  )
}
