import { IconHome, IconSettings, IconWorld } from "@tabler/icons-react"

import type { ShellNavItem } from "~/shell/shell-types"
import { spacePath } from "~grmcore/modules/areas"
import type { OrderedNavItem } from "~grmcore/modules/nav"

// A space's core pages, for the sidebar. `order` places module items
// (app/modules/<id>/module.ts → nav.space) among these: modules default to 50,
// between Overview and Settings (sites 40, team 80, billing 90).
export const spaceNav = (slug: string): OrderedNavItem[] => [
  { href: spacePath(slug), label: "Overview", icon: IconHome, order: 0 },
  {
    href: spacePath(slug, "settings"),
    label: "Settings",
    icon: IconSettings,
    order: 100,
    can: "space:update",
  },
]

export const appSecondaryNav: ShellNavItem[] = [
  { href: "/", label: "Website", icon: IconWorld },
]
