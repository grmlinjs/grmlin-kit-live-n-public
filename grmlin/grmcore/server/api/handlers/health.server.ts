import { sql } from "drizzle-orm"

import { db } from "~neon/db.server"

/** Liveness + database check for uptime monitors. */
export async function healthHandler() {
  try {
    await db().execute(sql`select 1`)
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false }, { status: 503 })
  }
}
