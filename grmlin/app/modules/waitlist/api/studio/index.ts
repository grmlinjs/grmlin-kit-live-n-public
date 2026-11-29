// GET /api/studio/waitlist?q=&before= → { entries, counts }: newest first, 50 a page.
import { adminHandler } from "~grmcore/server/auth/session.server"

import { counts, list } from "../../server/waitlist-entries.server"

export const GET = adminHandler(async ({ request }) => {
  const params = new URL(request.url).searchParams
  const [entries, c] = await Promise.all([
    list({
      q: params.get("q")?.trim() || undefined,
      before: params.get("before") || undefined,
    }),
    counts(),
  ])
  return Response.json({ entries, counts: c })
})
