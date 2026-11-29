// GET  /api/spaces/<slug>/support/:id → the ticket and its messages
// POST /api/spaces/<slug>/support/:id { body } → reply (reopens it; ticket:create)
// PUT  /api/spaces/<slug>/support/:id { status: "open" | "closed" } → close or reopen
import { z } from "zod"

import { json, notFound } from "~grmcore/server/api/respond.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"

import { personOf } from "../../server/support-person.server"
import {
  customerReply,
  getSpaceTicket,
  setSpaceTicketStatus,
} from "../../server/support-tickets.server"
import { replySchema } from "../../support-ticket-model"

/** "waiting" is support's to set, not the space's. */
const spaceStatusSchema = z.object({
  status: z.enum(["open", "closed"], "A space can close or reopen a ticket"),
})

export const GET = spaceHandler({}, async ({ db, params }) => {
  const found = await getSpaceTicket(db, params.id!)
  return found ? json(found) : notFound()
})

export const POST = spaceHandler(
  { can: "ticket:create", body: replySchema },
  async ({ body, db, params, session }) => {
    const found = await customerReply(
      db,
      params.id!,
      personOf(session),
      body.body
    )
    return found ? json(found) : notFound()
  }
)

export const PUT = spaceHandler(
  { can: "ticket:create", body: spaceStatusSchema },
  async ({ body, db, params }) => {
    const t = await setSpaceTicketStatus(db, params.id!, body.status)
    return t ? json(t) : notFound()
  }
)
