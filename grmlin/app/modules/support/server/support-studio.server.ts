// The Studio overview tile: tickets waiting for you.
import type { StudioStat } from "~grmcore/modules/api"

import { openCount } from "./support-tickets.server"

export async function studioStats(): Promise<StudioStat[]> {
  return [
    {
      label: "Open tickets",
      value: await openCount(),
      href: "/studio/support",
    },
  ]
}
