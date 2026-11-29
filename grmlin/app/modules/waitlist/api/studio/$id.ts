// DELETE /api/studio/waitlist/{id} → take someone off the list (they asked by email).
import { adminHandler } from "~grmcore/server/auth/session.server"
import { notFound } from "~grmcore/server/api/respond.server"

import { remove } from "../../server/waitlist-entries.server"

export const DELETE = adminHandler(async ({ params }) =>
  (await remove(params.id!)) ? Response.json({ ok: true }) : notFound()
)
