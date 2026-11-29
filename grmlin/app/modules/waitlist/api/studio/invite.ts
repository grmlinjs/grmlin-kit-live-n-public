// POST /api/studio/waitlist/invite → { sent, failed, total, confirmed, waiting }:
// email "we're open" to the next 20 confirmed people, oldest first. Click
// again for the next 20. Sign-ups must be open, or the link leads nowhere.
import grmlinConfig from "~grmcore/current"
import { adminHandler } from "~grmcore/server/auth/session.server"

import { inviteNext } from "../../server/waitlist-entries.server"
import { INVITE_BATCH } from "../../waitlist-entry-model"

export const POST = adminHandler(async () => {
  if (!grmlinConfig.modules.auth.signup)
    return Response.json(
      {
        error:
          "Sign-ups are closed, so the email's link would lead nowhere. Open them first: grmlin.config.ts → modules.auth.signup: true.",
      },
      { status: 409 }
    )
  return Response.json(await inviteNext(INVITE_BATCH))
})
