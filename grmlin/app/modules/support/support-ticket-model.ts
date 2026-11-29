// Shared by the pages and the API: shapes, statuses, validation.
import { z } from "zod"

export const STATUSES = {
  open: { label: "Open", hint: "Needs a reply from support" },
  waiting: { label: "Waiting", hint: "Waiting on the customer" },
  closed: { label: "Closed", hint: "Done" },
} as const
export type TicketStatus = keyof typeof STATUSES

export type Ticket = {
  id: string
  number: number
  subject: string
  status: TicketStatus
  /** The account that opened it (Studio: "Log in as them"). */
  createdBy: string | null
  createdByName: string | null
  createdByEmail: string | null
  createdAt: string
  lastMessageAt: string
  lastFromStaff: boolean
  /** Studio only: which space asked. */
  space?: { id: string; name: string; slug: string }
}

export type Message = {
  id: string
  authorName: string
  fromStaff: boolean
  body: string
  createdAt: string
}

export const newTicketSchema = z.object({
  subject: z.string().trim().min(3, "Give it a subject").max(140),
  body: z.string().trim().min(1, "Say what's going on").max(10_000),
})

export const replySchema = z.object({
  body: z.string().trim().min(1, "Write a reply").max(10_000),
  /** Studio: set the status in the same go (default: waiting on the customer). */
  status: z.enum(["open", "waiting", "closed"]).optional(),
})

export const statusSchema = z.object({
  status: z.enum(["open", "waiting", "closed"]),
})
