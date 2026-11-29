// ============================================================
// defineModule(): the manifest in app/modules/<id>/module.ts
// ============================================================
// Pages and API endpoints are declared by folders (docs.grmlin.org/modules §4), so
// the manifest only holds what folders can't say. It grows when a real module
// needs more, not before.
// ============================================================
import type { ShellNavItem } from "~/shell/shell-types"

import type { PageArea } from "./areas.ts"

export type ModuleNavItem = {
  label: string
  icon: ShellNavItem["icon"]
  /** Below the module's own URL, e.g. "settings" → /space/<slug>/<id>/settings. Default: "". */
  path?: string
  /** Sort position in the sidebar; core items use 0–100. Default 50. */
  order?: number
  /** Also active on deeper URLs (default true). */
  matchNested?: boolean
  /** Only show to these space roles, e.g. ["owner", "admin"]. Default: everyone. */
  roles?: string[]
  /** Only show to roles with this permission, e.g. "site:publish" (usually better than `roles`). */
  can?: string
}

export type ModuleManifest = {
  /** Must equal the folder name; also the URL segment. */
  id: string
  title: string
  /** One line: what it does. Shown in Studio → Modules. */
  description: string
  /** Modules that must be on for this one to work (checked at build). */
  dependsOn?: string[]
  /** Sidebar items per area. The href is the module's URL in that area. */
  nav?: Partial<Record<Exclude<PageArea, "public">, ModuleNavItem[]>>
  /**
   * Answers requests for <name>.<domain> (one module at most). Its front door
   * (server/index.server.ts) then exports `serveSubdomain: SubdomainHandler`.
   */
  subdomains?: boolean
  /**
   * What roles can be allowed to do here: resource → actions, e.g.
   * { site: ["create", "update", "delete", "publish"] }. Grant them in
   * grmlin.config.ts → roles ("site:publish", "site:*"); check them with
   * spaceHandler({ can: "site:publish" }) and useSpace().can("site:publish").
   */
  permissions?: Record<string, readonly string[]>
}

/** Identity function: gives app/modules/<id>/module.ts full type checking. */
export function defineModule<const M extends ModuleManifest>(manifest: M): M {
  return manifest
}
