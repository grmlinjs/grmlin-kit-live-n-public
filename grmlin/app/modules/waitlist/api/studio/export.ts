// GET /api/studio/waitlist/export → waitlist.csv: every confirmed person,
// oldest first, to import into any email tool.
import { adminHandler } from "~grmcore/server/auth/session.server"

import { allConfirmed } from "../../server/waitlist-entries.server"
import { csvCell } from "../../waitlist-entry-model"

export const GET = adminHandler(async () => {
  const rows = await allConfirmed()
  const csv = [
    "email,source,joined,confirmed,emailed_open",
    ...rows.map((r) =>
      [r.email, r.source, r.createdAt, r.confirmedAt, r.invitedAt]
        .map(csvCell)
        .join(",")
    ),
  ].join("\r\n")
  return new Response(csv + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="waitlist-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  })
})
