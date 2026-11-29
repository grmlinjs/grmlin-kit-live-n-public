// ============================================================
// Per-minute rate limits for our own endpoints
// ============================================================
//   const limited = await rateLimited(`public:${ip}`, 60)
//   if (limited) return limited                       // 429 + Retry-After
// A fixed one-minute window, counted in one atomic upsert in the database
// (table request_rate), so it holds across serverless instances and
// parallel requests can't both slip under. Better Auth limits /api/auth
// itself; API keys have their own counter (api-keys.server.ts).
// ============================================================
import { sql } from "drizzle-orm"

import { db, schema } from "~neon/db.server"

const { requestRate } = schema

/** One more request for `key` this minute: a 429 to return once over `max`, else null. */
export async function rateLimited(
  key: string,
  max: number
): Promise<Response | null> {
  const windowStart = new Date(Math.floor(Date.now() / 60_000) * 60_000)
  const [row] = await db()
    .insert(requestRate)
    .values({ key, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: requestRate.key,
      set: {
        count: sql`case when ${requestRate.windowStart} = excluded.window_start then ${requestRate.count} + 1 else 1 end`,
        windowStart: sql`excluded.window_start`,
      },
    })
    .returning({ count: requestRate.count })
  if ((row?.count ?? 1) <= max) return null
  const retryAfter = Math.ceil(
    (windowStart.getTime() + 60_000 - Date.now()) / 1000
  )
  return Response.json(
    { error: "Too many requests. Try again in a minute." },
    { status: 429, headers: { "Retry-After": String(Math.max(retryAfter, 1)) } }
  )
}
