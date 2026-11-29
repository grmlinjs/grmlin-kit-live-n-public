import type { StudioStat } from "~grmcore/modules/api"

import { counts } from "./waitlist-entries.server"

export async function studioStats(): Promise<StudioStat[]> {
  const c = await counts()
  return [
    { label: "On the waitlist", value: c.confirmed, href: "/studio/waitlist" },
  ]
}
