// ============================================================
// Space slugs in the database: find a space, check and retire slugs
// ============================================================
// No auth imports: grmcore/server/auth/auth.server.ts uses these in its hooks.
// ============================================================
import { and, eq, gt } from "drizzle-orm"

import { RETIRED_SLUG_DAYS } from "~grmcore/spaces"
import { db, schema } from "~neon/db.server"

const { organization, spaceSlug } = schema

const retiredSince = () => new Date(Date.now() - RETIRED_SLUG_DAYS * 864e5)

export type Space = {
  id: string
  slug: string
  name: string
  logo: string | null
}

/** The space at `slug`, following a recent rename. */
export async function findSpace(slug: string): Promise<Space | null> {
  const columns = {
    id: organization.id,
    slug: organization.slug,
    name: organization.name,
    logo: organization.logo,
  }
  const [current] = await db()
    .select(columns)
    .from(organization)
    .where(eq(organization.slug, slug))
    .limit(1)
  if (current) return current
  const [renamed] = await db()
    .select(columns)
    .from(spaceSlug)
    .innerJoin(organization, eq(organization.id, spaceSlug.spaceId))
    .where(
      and(eq(spaceSlug.slug, slug), gt(spaceSlug.retiredAt, retiredSince()))
    )
    .limit(1)
  return renamed ?? null
}

/** Is `slug` free for `spaceId` (not another space's current or recently retired slug)? */
export async function slugAvailable(slug: string, spaceId?: string) {
  const [taken] = await db()
    .select({ id: organization.id })
    .from(organization)
    .where(eq(organization.slug, slug))
    .limit(1)
  if (taken && taken.id !== spaceId) return false
  const [retired] = await db()
    .select({ spaceId: spaceSlug.spaceId })
    .from(spaceSlug)
    .where(
      and(eq(spaceSlug.slug, slug), gt(spaceSlug.retiredAt, retiredSince()))
    )
    .limit(1)
  return !retired || retired.spaceId === spaceId
}

/** Remember `oldSlug` so /space/<oldSlug> keeps working after a rename. */
export async function retireSlug(spaceId: string, oldSlug: string) {
  await db()
    .insert(spaceSlug)
    .values({ slug: oldSlug, spaceId })
    .onConflictDoUpdate({
      target: spaceSlug.slug,
      set: { spaceId, retiredAt: new Date() },
    })
}
