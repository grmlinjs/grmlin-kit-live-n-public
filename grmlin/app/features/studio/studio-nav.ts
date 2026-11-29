import {
  IconBuildingStore,
  IconChartBar,
  IconClockPlay,
  IconDatabase,
  IconFileText,
  IconHistory,
  IconKey,
  IconLayoutDashboard,
  IconPalette,
  IconSettingsCog,
  IconToggleRight,
  IconUsers,
  IconWorld,
} from "@tabler/icons-react"

import type { ShellNavItem } from "~/shell/shell-types"

/** The business: always available to platform admins, in production too. */
export const studioBusinessNav: ShellNavItem[] = [
  { href: "/studio", label: "Overview", icon: IconChartBar },
  { href: "/studio/users", label: "Users", icon: IconUsers },
  { href: "/studio/tenants", label: "Tenants", icon: IconBuildingStore },
  { href: "/studio/audit", label: "Audit log", icon: IconHistory },
  { href: "/studio/api-keys", label: "API keys", icon: IconKey },
]

/** The codebase: only while running the dev server (edits files). */
export const studioProjectNav: ShellNavItem[] = [
  { href: "/studio/project", label: "Setup", icon: IconSettingsCog },
  { href: "/studio/modules", label: "Modules", icon: IconToggleRight },
  { href: "/studio/credentials", label: "Credentials", icon: IconKey },
  {
    href: "/studio/content",
    label: "Content",
    icon: IconFileText,
    matchNested: true,
  },
  { href: "/studio/site", label: "Site", icon: IconPalette },
  { href: "/studio/database", label: "Database", icon: IconDatabase },
  { href: "/studio/cron", label: "Cron", icon: IconClockPlay },
]

export const studioLinks: ShellNavItem[] = [
  { href: "/", label: "Website", icon: IconWorld },
  { href: "/space", label: "App", icon: IconLayoutDashboard },
]
