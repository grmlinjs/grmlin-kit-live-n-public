// POST /api/public/waitlist { email, source? } → { ok, emailSent }: join the
// waitlist; a confirmation email follows. The same answer whether or not the
// email was on the list already, so it can't be used to check who is.
import type { ModuleHandler } from "~grmcore/modules/api"
import { readBody } from "~grmcore/server/api/respond.server"
import { clientIp } from "~grmcore/server/http/client-ip.server"
import { rateLimited } from "~grmcore/server/http/rate-limit.server"

import { join } from "../../server/waitlist-entries.server"
import { cleanSource, joinSchema } from "../../waitlist-entry-model"

/** Each join sends an email: a few a minute per address is plenty for people. */
const JOINS_PER_MINUTE = 5

export const POST: ModuleHandler = async (request) => {
  const ip = clientIp(request)
  const limited = ip
    ? await rateLimited(`waitlist:${ip}`, JOINS_PER_MINUTE)
    : null
  if (limited) return limited
  const body = await readBody(request, joinSchema)
  if (body instanceof Response) return body
  // A bot filled in the field people can't see: say yes, do nothing.
  if (body.website) return Response.json({ ok: true, emailSent: true })
  const { emailSent } = await join(body.email, cleanSource(body.source))
  return Response.json({ ok: true, emailSent })
}
POST.body = joinSchema
