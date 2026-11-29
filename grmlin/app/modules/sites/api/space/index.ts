// GET  /api/spaces/<slug>/sites → the space's sites, summaries (GET …/sites/:id has the content)
// POST /api/spaces/<slug>/sites { slug, type, name } → a new (unpublished) site
import { randomUUID } from "node:crypto"

import { z } from "zod"

import {
  badRequest,
  isUniqueViolation,
  json,
} from "~grmcore/server/api/respond.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"

import { site } from "../../schema"
import {
  slugProblem,
  toRecord,
  toSummary,
} from "../../server/sites-records.server"
import {
  defaultContent,
  defaultDesign,
  SITE_TYPES,
  type SiteType,
} from "../../sites-site-model"

export const GET = spaceHandler({}, async ({ db }) => {
  const rows = await db.select(site, undefined, { orderBy: [site.createdAt] })
  return json(rows.map(toSummary))
})

const createSchema = z.object({
  slug: z.string().trim().toLowerCase(),
  type: z.enum(Object.keys(SITE_TYPES) as [SiteType, ...SiteType[]]),
  name: z.string().trim().min(1).max(80),
})

export const POST = spaceHandler(
  { can: "site:create", body: createSchema },
  async ({ body, db }) => {
    const { slug, type, name } = body
    const problem = await slugProblem(slug)
    if (problem) return badRequest(problem, { field: "slug" })
    try {
      const row = await db.insert(site, {
        id: randomUUID(),
        slug,
        type,
        content: defaultContent(type, name),
        design: defaultDesign(),
      })
      return json(toRecord(row), 201)
    } catch (error) {
      // Someone took it between the check and the insert.
      if (isUniqueViolation(error))
        return badRequest("That name is taken", { field: "slug" })
      throw error
    }
  }
)
