import { IconHourglassHigh } from "@tabler/icons-react"

import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "waitlist",
  title: "Waitlist",
  description:
    "Before launch: people join at /waitlist and confirm by email; you see them in Studio, download them as CSV, and email them when you open.",
  nav: {
    studio: [{ label: "Waitlist", icon: IconHourglassHigh, order: 6 }],
  },
})
