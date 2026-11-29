// Shared by the sites API endpoints (api/space/*).
import { eq } from "drizzle-orm"

import { deleteSpaceFiles } from "~/modules/uploads/server/index.server"
import { subdomainProblem } from "~grmcore/hosts"
import type { SpaceDb } from "~grmcore/server/spaces/space.server"
import { db } from "~neon/db.server"

import { site } from "../schema"

/** The API shape of a site row. */
export const toRecord = (row: typeof site.$inferSelect) => ({
  id: row.id,
  slug: row.slug,
  type: row.type,
  content: row.content,
  design: row.design,
  published: row.published,
  updatedAt: row.updatedAt,
})

/** The list's shape: the page title only, not the whole page content. */
export const toSummary = (row: typeof site.$inferSelect) => ({
  id: row.id,
  slug: row.slug,
  type: row.type,
  name: row.content.name,
  published: row.published,
  updatedAt: row.updatedAt,
})

async function slugTaken(slug: string) {
  const [row] = await db()
    .select({ id: site.id })
    .from(site)
    .where(eq(site.slug, slug))
    .limit(1)
  return Boolean(row)
}

/** Why a slug can't be used (format, reserved, taken), or null. */
export async function slugProblem(slug: string) {
  return (
    subdomainProblem(slug) ??
    ((await slugTaken(slug)) ? "That name is taken" : null)
  )
}

/**
 * After a site's photo was replaced or the site deleted: remove the old
 * uploads from the bucket, unless another site of the space still shows them.
 */
export async function releaseImages(sdb: SpaceDb, urls: string[]) {
  const dropped = urls.filter(Boolean)
  if (!dropped.length) return
  const inUse = new Set(
    (await sdb.select(site)).map((s) => s.content.avatar).filter(Boolean)
  )
  await deleteSpaceFiles(
    sdb.spaceId,
    dropped.filter((url) => !inUse.has(url))
  )
}
