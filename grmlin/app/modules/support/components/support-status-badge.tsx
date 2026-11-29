import { StatusBadge, type StatusTone } from "~ui/shared/shared-status-badge"

import { STATUSES, type TicketStatus } from "../support-ticket-model"

const TONE: Record<TicketStatus, StatusTone> = {
  open: "orange", // needs an answer from you
  waiting: "blue", // waiting on the customer
  closed: "grey",
}

/** A ticket's status: "● Open", "● Waiting", "● Closed". */
export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <StatusBadge tone={TONE[status]} title={STATUSES[status].hint}>
      {STATUSES[status].label}
    </StatusBadge>
  )
}
