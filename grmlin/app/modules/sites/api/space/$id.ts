// GET | PUT | DELETE /api/spaces/<slug>/sites/:id (a site of that space)
import { eq } from "drizzle-orm"
import { z } from "zod"

import { json, notFound } from "~grmcore/server/api/respond.server"
import {
  spaceHandler,
  type SpaceContext,
} from "~grmcore/server/spaces/space.server"

import { site } from "../../schema"
import { releaseImages, toRecord } from "../../server/sites-records.server"
import { siteContentSchema, siteDesignSchema } from "../../sites-site-model"

// ctx.db only sees this space's rows, so another space's id is a 404.
const thisSite = ({ params }: SpaceContext) => eq(site.id, params.id!)

export const GET = spaceHandler({}, async (ctx) => {
  const row = await ctx.db.first(site, thisSite(ctx))
  return row ? json(toRecord(row)) : notFound()
})

const updateSchema = z.object({
  content: siteContentSchema.optional(),
  design: siteDesignSchema.optional(),
  published: z.boolean().optional(),
})

export const PUT = spaceHandler(
  { can: "site:update", body: updateSchema },
  async (ctx) => {
    const patch = ctx.body
    // Going live or offline is its own permission.
    const current = await ctx.db.first(site, thisSite(ctx))
    if (!current) return notFound()
    if (
      patch.published !== undefined &&
      patch.published !== current.published &&
      !ctx.can("site:publish")
    )
      return json({ error: "Your role can't publish sites" }, 403)
    if (Object.keys(patch).length === 0) return json(toRecord(current))
    const [row] = await ctx.db.update(site, patch, thisSite(ctx))
    if (!row) return notFound()
    if (row.content.avatar !== current.content.avatar)
      await releaseImages(ctx.db, [current.content.avatar])
    return json(toRecord(row))
  }
)

export const DELETE = spaceHandler({ can: "site:delete" }, async (ctx) => {
  const [gone] = await ctx.db.delete(site, thisSite(ctx))
  if (!gone) return notFound()
  await releaseImages(ctx.db, [gone.content.avatar])
  return json({ ok: true })
})
