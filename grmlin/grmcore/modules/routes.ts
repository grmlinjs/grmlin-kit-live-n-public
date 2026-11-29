// Turns the generated page tree (app/modules/routes.generated.ts) into React
// Router routes for one area. Used by app/routes.ts:
//   layout("routes/space/space-layout.tsx", [ …core pages, ...moduleRoutes("space") ])
import {
  index,
  layout,
  prefix,
  route,
  type RouteConfigEntry,
} from "@react-router/dev/routes"

import type { PageArea } from "./areas.ts"
import type { PageNode } from "./scan.ts"

/** module id → area → page tree (what the generator writes). */
export type ModulePages = Record<string, Partial<Record<PageArea, PageNode[]>>>

function toRoutes(nodes: PageNode[]): RouteConfigEntry[] {
  return nodes.flatMap((n): RouteConfigEntry[] => {
    if (n.kind === "index") return [index(n.file)]
    if (n.kind === "route") return [route(n.path, n.file)]
    if (n.kind === "layout") return [layout(n.file, toRoutes(n.children))]
    return prefix(n.path, toRoutes(n.children))
  })
}

/** Every enabled module's pages in `area`, each under its module id. */
export function moduleRoutes(
  pages: ModulePages,
  area: PageArea
): RouteConfigEntry[] {
  return Object.entries(pages).flatMap(([id, areas]) => {
    const tree = areas[area]
    if (!tree) return []
    // Public pages sit at the site root (/<id>/…) like the others.
    return prefix(id, toRoutes(tree))
  })
}
