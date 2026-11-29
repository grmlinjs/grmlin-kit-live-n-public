import {
  IconBuildingStore,
  IconDatabase,
  IconShieldLock,
  IconUser,
} from "@tabler/icons-react"

import type { OrderedNavItem } from "~grmcore/modules/nav"

// The account area's own pages. Modules add theirs (module.ts → nav.account),
// default order 50: between Security and Spaces.
export const accountNav: OrderedNavItem[] = [
  { href: "/account", label: "Profile", icon: IconUser, order: 0 },
  {
    href: "/account/security",
    label: "Security",
    icon: IconShieldLock,
    order: 10,
  },
  {
    href: "/account/data",
    label: "Your data",
    icon: IconDatabase,
    order: 20,
  },
  {
    href: "/account/spaces",
    label: "Your spaces",
    icon: IconBuildingStore,
    order: 90,
  },
]
