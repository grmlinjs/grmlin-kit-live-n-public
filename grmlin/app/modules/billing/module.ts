import { IconCreditCard } from "@tabler/icons-react"

import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "billing",
  title: "Billing",
  description:
    "A space's plan page: pick a plan, pay through Polar or Stripe, manage the subscription.",
  nav: {
    space: [{ label: "Billing", icon: IconCreditCard, order: 90 }],
  },
})
