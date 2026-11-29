// GET /api/spaces/<slug>/sites/check?slug= → { ok, problem? } (live check while typing)
import { json } from "~grmcore/server/api/respond.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"

import { slugProblem } from "../../server/sites-records.server"

export const GET = spaceHandler({}, async ({ request }) => {
  const slug = (
    new URL(request.url).searchParams.get("slug") ?? ""
  ).toLowerCase()
  const problem = await slugProblem(slug)
  return json({ ok: !problem, problem })
})
