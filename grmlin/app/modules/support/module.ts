import { IconLifebuoy } from "@tabler/icons-react"

import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "support",
  title: "Support",
  description:
    "Tickets: a space asks you for help from /space/<slug>/support; you answer from Studio → Support.",
  nav: {
    space: [{ label: "Support", icon: IconLifebuoy, order: 95 }],
    studio: [{ label: "Support", icon: IconLifebuoy, order: 5 }],
  },
  // Granted in grmlin.config.ts → roles. Anyone on the team can read the
  // space's tickets; ticket:create lets them open one and reply.
  permissions: { ticket: ["create"] },
})
