// Sidebar items the enabled modules add to an area (browser-safe).
import type { ShellNavItem } from "~/shell/shell-types"
import { roleCan } from "~/features/auth/auth-permissions"
import { modules } from "~/modules/registry.generated"

import type { PageArea } from "./areas.ts"
import type { ModuleManifest } from "./define.ts"

export type OrderedNavItem = ShellNavItem & {
  order: number
  roles?: string[]
  /** Only for roles with this permission, e.g. "member:invite". */
  can?: string
}

/**
 * Nav items for `area`, with hrefs under `base` (the area's URL, e.g. "/space/grmlin").
 * Merge with the area's own items and sort by `order`.
 */
export function moduleNav(
  area: Exclude<PageArea, "public">,
  base: string
): OrderedNavItem[] {
  return (modules as readonly ModuleManifest[]).flatMap((m) =>
    (m.nav?.[area] ?? []).map((item) => ({
      href: [base, m.id, item.path].filter(Boolean).join("/"),
      label: item.label,
      icon: item.icon,
      matchNested: item.matchNested ?? true,
      order: item.order ?? 50,
      roles: item.roles,
      can: item.can,
    }))
  )
}

/** Core + module items, by order; drops items the role may not see. */
export function mergeNav(
  items: OrderedNavItem[],
  role?: string
): OrderedNavItem[] {
  return items
    .filter((i) => !i.roles || (role !== undefined && i.roles.includes(role)))
    .filter((i) => !i.can || roleCan(role, i.can))
    .sort((a, b) => a.order - b.order)
}
