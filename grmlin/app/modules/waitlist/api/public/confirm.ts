// POST /api/public/waitlist/confirm { token } → { ok }: the person clicked
// "Confirm my place" on the page their email linked to. A POST, not the
// link itself, so mail scanners that open links can't confirm for them.
import type { ModuleHandler } from "~grmcore/modules/api"
import { notFound, readBody } from "~grmcore/server/api/respond.server"

import { confirm } from "../../server/waitlist-entries.server"
import { tokenSchema } from "../../waitlist-entry-model"

export const POST: ModuleHandler = async (request) => {
  const body = await readBody(request, tokenSchema)
  if (body instanceof Response) return body
  return (await confirm(body.token))
    ? Response.json({ ok: true })
    : notFound(
        "This link doesn't work any more. Join again on the waitlist page."
      )
}
POST.body = tokenSchema
