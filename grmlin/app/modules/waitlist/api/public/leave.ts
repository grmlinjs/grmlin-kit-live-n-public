// POST /api/public/waitlist/leave { token } → { ok }: off the list for good
// (the row is deleted). A POST behind a button, like confirm.
import type { ModuleHandler } from "~grmcore/modules/api"
import { notFound, readBody } from "~grmcore/server/api/respond.server"

import { leave } from "../../server/waitlist-entries.server"
import { tokenSchema } from "../../waitlist-entry-model"

export const POST: ModuleHandler = async (request) => {
  const body = await readBody(request, tokenSchema)
  if (body instanceof Response) return body
  return (await leave(body.token))
    ? Response.json({ ok: true })
    : notFound("You're not on the list (any more).")
}
POST.body = tokenSchema
