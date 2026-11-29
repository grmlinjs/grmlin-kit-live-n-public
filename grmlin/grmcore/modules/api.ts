// ============================================================
// Module API endpoints: one file per URL, one export per method
// ============================================================
//   // app/modules/sites/api/space/$id.ts  →  /api/spaces/:slug/sites/:id
//   export const GET: ModuleHandler = async (request, { params }) => …
//   export const PUT: ModuleHandler = async (request, { params }) => …
// HEAD is answered by GET. Other methods get 405 with an Allow header.
// ============================================================

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
export const HTTP_METHODS: HttpMethod[] = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
]

export type ModuleHandler = ((
  request: Request,
  ctx: { params: Record<string, string> }
) => Response | Promise<Response>) & {
  /**
   * The JSON body it accepts (a zod schema): spaceHandler/adminHandler with
   * `{ body }` set this, check requests against it, and /api/openapi.json
   * describes it. One schema, so the docs can't drift from the check.
   */
  body?: import("zod").ZodType
}

export type ModuleEndpoint = {
  module: string
  area: string
  /** "/api/spaces/:slug/sites/:id" */
  pattern: string
  handlers: Partial<Record<HttpMethod, ModuleHandler>> & Record<string, unknown>
  /** The file's top comment (shown in /api/openapi.json). */
  doc?: string
}

/** "/api/spaces/:slug/sites/:id" → matcher returning params, or null. */
export function compilePattern(pattern: string) {
  const names: string[] = []
  const source = pattern
    .split("/")
    .map((part) => {
      if (part === "*") {
        names.push("*")
        return "(.*)"
      }
      if (part.startsWith(":")) {
        names.push(part.slice(1))
        return "([^/]+)"
      }
      return part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    })
    .join("/")
  const re = new RegExp(`^${source}/?$`)
  return (pathname: string): Record<string, string> | null => {
    const m = re.exec(pathname)
    if (!m) return null
    const params: Record<string, string> = {}
    for (const [i, n] of names.entries()) {
      const value = safeDecode(m[i + 1] ?? "")
      // A broken %-escape (e.g. "%E0") matches nothing: a 404, not a crash.
      if (value === null) return null
      params[n] = value
    }
    return params
  }
}

/** decodeURIComponent, or null for a malformed escape instead of a URIError. */
export function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}

/**
 * A request for <subdomain>.<domain>, routed by core (grmcore/server/hosts.server.ts)
 * to the module whose manifest says `subdomains: true`.
 */
export type SubdomainHandler = (
  request: Request,
  ctx: {
    subdomain: string
    /** The original host, e.g. "jane.acme.com". */
    host: string
    /** The original path (also behind the Netlify edge rewrite). */
    pathname: string
  }
) => Promise<Response>

/** One tile on the Studio overview. */
export type StudioStat = { label: string; value: number; href?: string }

/** What core passes to a module's demo seed (bun run grm:db:seed, dev only). */
export type DemoSeedContext = {
  /** The demo space ("Grmlin Inc") and its owner. */
  spaceId: string
  ownerId: string
  /** APP_URL without a trailing slash. */
  appUrl: string
}

/**
 * A module's server front door (app/modules/<id>/server/index.server.ts).
 * Core looks for these optional exports.
 */
export type ModuleServer = {
  /** With `subdomains: true` in module.ts. */
  serveSubdomain?: SubdomainHandler
  /** Adds the module's demo rows; safe to run again. Returns a summary. */
  seedDemo?: (ctx: DemoSeedContext) => Promise<Record<string, number> | void>
  /** Numbers for the Studio overview, e.g. [{ label: "Sites", value: 12, href: "/studio/sites" }]. */
  studioStats?: () => Promise<StudioStat[]>
  /**
   * "Download my data": what this module holds about one person, as plain
   * JSON (no secrets). Shown under `modules.<id>` in their export.
   */
  exportUser?: (userId: string) => Promise<unknown>
  /**
   * "Delete my account": remove or anonymise what this module holds about one
   * person in spaces that live on (e.g. their name on a ticket). Runs before
   * the account goes; throw to stop the deletion.
   */
  eraseUser?: (userId: string) => Promise<void>
  /**
   * A space was deleted. Its rows go by themselves (space_id cascades); this
   * is for what lives outside the database, such as files in the bucket.
   */
  eraseSpace?: (spaceId: string) => Promise<void>
} & {
  /** Plus whatever it offers other modules (e.g. uploads' deleteSpaceFiles). */
  [name: string]: unknown
}
