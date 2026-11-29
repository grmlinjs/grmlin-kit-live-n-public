import type { ComponentType, SVGProps } from "react"

export type ShellNavItem = {
  href: string
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** Opens in a new tab, never "active". */
  external?: boolean
  /** Also active on nested paths (e.g. /dashboard/bookings/123 for /dashboard/bookings). */
  matchNested?: boolean
}
