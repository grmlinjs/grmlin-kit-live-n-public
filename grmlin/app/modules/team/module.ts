import { IconUsers } from "@tabler/icons-react"

import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "team",
  title: "Team",
  description:
    "The people in a space: invite the team and guests, change roles, hand over ownership.",
  nav: {
    space: [
      { label: "Team", icon: IconUsers, order: 80, can: "member:invite" },
    ],
  },
})
