// Browser calls to the waitlist API (the public page and Studio).
import { api, send } from "~/lib/api"

import type { Counts, Entry } from "./waitlist-entry-model"

export const waitlistApi = {
  join: (input: { email: string; source?: string; website?: string }) =>
    api<{ ok: true; emailSent: boolean }>(
      "/api/public/waitlist",
      send("POST", input)
    ),
  confirm: (token: string) =>
    api<{ ok: true }>("/api/public/waitlist/confirm", send("POST", { token })),
  leave: (token: string) =>
    api<{ ok: true }>("/api/public/waitlist/leave", send("POST", { token })),
}

export const studioWaitlistApi = {
  list: (q: string, before: string) => {
    const query = new URLSearchParams()
    if (q) query.set("q", q)
    if (before) query.set("before", before)
    return api<{ entries: Entry[]; counts: Counts }>(
      `/api/studio/waitlist?${query}`
    )
  },
  remove: (id: string) =>
    api<{ ok: true }>(`/api/studio/waitlist/${id}`, { method: "DELETE" }),
  invite: () =>
    api<Counts & { sent: number; failed: string[] }>(
      "/api/studio/waitlist/invite",
      { method: "POST" }
    ),
  EXPORT_URL: "/api/studio/waitlist/export",
}
