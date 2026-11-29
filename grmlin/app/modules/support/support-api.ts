// Browser calls to the support API (space side and Studio side).
import { spaceApi } from "~grmcore/modules/areas"
import { api, send } from "~/lib/api"

import type { Message, Ticket, TicketStatus } from "./support-ticket-model"

export type Thread = { ticket: Ticket; messages: Message[] }

/** One space's tickets: supportApi(slug).list(), .open(…), .reply(id, body)… */
export function supportApi(space: string) {
  const url = (...path: string[]) => spaceApi(space, "support", ...path)
  return {
    list: () => api<Ticket[]>(url()),
    get: (id: string) => api<Thread>(url(id)),
    open: (input: { subject: string; body: string }) =>
      api<Ticket>(url(), send("POST", input)),
    reply: (id: string, body: string) =>
      api<Thread>(url(id), send("POST", { body })),
    setStatus: (id: string, status: "open" | "closed") =>
      api<Ticket>(url(id), send("PUT", { status })),
  }
}

/** Studio: every space's tickets. */
export const studioSupportApi = {
  list: (statuses: TicketStatus[] = []) =>
    api<Ticket[]>(
      `/api/studio/support${statuses.length ? `?status=${statuses.join(",")}` : ""}`
    ),
  get: (id: string) => api<Thread>(`/api/studio/support/${id}`),
  reply: (id: string, body: string, status?: TicketStatus) =>
    api<Thread>(`/api/studio/support/${id}`, send("POST", { body, status })),
  setStatus: (id: string, status: TicketStatus) =>
    api<Ticket>(`/api/studio/support/${id}`, send("PUT", { status })),
}
