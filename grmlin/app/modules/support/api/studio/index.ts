// GET /api/studio/support?status=open,waiting → every space's tickets, latest first
import { adminHandler } from "~grmcore/server/auth/session.server"

import { listAllTickets } from "../../server/support-tickets.server"
import { STATUSES, type TicketStatus } from "../../support-ticket-model"

export const GET = adminHandler(async ({ request }) => {
  const statuses = (new URL(request.url).searchParams.get("status") ?? "")
    .split(",")
    .filter((s): s is TicketStatus => s in STATUSES)
  return Response.json(await listAllTickets(statuses))
})
