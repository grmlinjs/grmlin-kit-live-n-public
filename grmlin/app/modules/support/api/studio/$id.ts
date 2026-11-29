// GET  /api/studio/support/:id → a ticket, its messages and its space
// POST /api/studio/support/:id { body, status? } → reply as support (then: waiting)
// PUT  /api/studio/support/:id { status } → open · waiting · closed
import { json, notFound } from "~grmcore/server/api/respond.server"
import { adminHandler } from "~grmcore/server/auth/session.server"

import {
  getAnyTicket,
  setAnyTicketStatus,
  staffReply,
} from "../../server/support-tickets.server"
import { replySchema, statusSchema } from "../../support-ticket-model"

export const GET = adminHandler(async ({ params }) => {
  const found = await getAnyTicket(params.id!)
  return found ? json(found) : notFound()
})

export const POST = adminHandler(
  { body: replySchema },
  async ({ body, params, session }) => {
    const found = await staffReply(
      params.id!,
      { id: session.user.id, name: session.user.name || "Support" },
      body.body,
      body.status
    )
    return found ? json(found) : notFound()
  }
)

export const PUT = adminHandler(
  { body: statusSchema },
  async ({ body, params }) => {
    const t = await setAnyTicketStatus(params.id!, body.status)
    return t ? json(t) : notFound()
  }
)
