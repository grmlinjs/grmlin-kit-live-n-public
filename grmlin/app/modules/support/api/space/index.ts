// GET  /api/spaces/<slug>/support → the space's tickets, latest activity first
// POST /api/spaces/<slug>/support { subject, body } → a new ticket (ticket:create)
import { json } from "~grmcore/server/api/respond.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"

import { personOf } from "../../server/support-person.server"
import {
  listSpaceTickets,
  openTicket,
} from "../../server/support-tickets.server"
import { newTicketSchema } from "../../support-ticket-model"

export const GET = spaceHandler({}, async ({ db }) =>
  json(await listSpaceTickets(db))
)

export const POST = spaceHandler(
  { can: "ticket:create", body: newTicketSchema },
  async ({ body, db, session }) =>
    json(await openTicket(db, personOf(session), body), 201)
)
