// Sites in Studio: the overview tiles and the list of every space's sites.
import { count, desc, eq } from "drizzle-orm"

import type { StudioStat } from "~grmcore/modules/api"
import { db, schema } from "~neon/db.server"

import { site } from "../schema"

export async function studioStats(): Promise<StudioStat[]> {
  const [[all], [live]] = await Promise.all([
    db().select({ n: count() }).from(site),
    db().select({ n: count() }).from(site).where(eq(site.published, true)),
  ])
  return [
    { label: "Sites", value: all!.n, href: "/studio/sites" },
    { label: "Live sites", value: live!.n, href: "/studio/sites" },
  ]
}

/** Every site on the platform, newest first, with its space. */
export function allSites(limit = 200) {
  return db()
    .select({
      id: site.id,
      slug: site.slug,
      type: site.type,
      published: site.published,
      createdAt: site.createdAt,
      space: schema.organization.name,
      spaceSlug: schema.organization.slug,
    })
    .from(site)
    .leftJoin(schema.organization, eq(schema.organization.id, site.spaceId))
    .orderBy(desc(site.createdAt))
    .limit(limit)
}
