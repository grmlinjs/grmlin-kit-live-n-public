// ============================================================
// /api/openapi.json: every documented endpoint, for other servers and tools
// ============================================================
// Built from the same tables the router uses, so it can't drift:
//   core routes with a `doc` (grmcore/server/api/router.server.ts)
//   every enabled module's API file; its top comment is the description,
//   and the `body` schema its handler checks is the request body
// Point a client generator, Postman/Bruno or an AI agent at it. Auth is a
// session cookie in the browser, or `Authorization: Bearer grm_…` (API keys).
// ============================================================
import { toJSONSchema, type ZodType } from "zod"

import { HTTP_METHODS, type ModuleEndpoint } from "~grmcore/modules/api"

export type DocumentedRoute = {
  methods: string[] | "*"
  path: string
  doc?: string
  /** The JSON body its writes take (POST/PUT/PATCH), as the handler checks it. */
  body?: ZodType
}

type Operation = {
  summary: string
  description?: string
  tags: string[]
  parameters?: {
    name: string
    in: "path"
    required: true
    schema: { type: "string" }
  }[]
  requestBody?: {
    required: true
    content: { "application/json": { schema: Record<string, unknown> } }
  }
  security?: Record<string, string[]>[]
  responses: Record<string, { description: string }>
}

/** A zod schema as JSON Schema, describing what a client may send. */
function jsonSchema(schema: ZodType): Record<string, unknown> {
  const { $schema: _, ...rest } = toJSONSchema(schema, {
    io: "input",
    unrepresentable: "any",
  }) as Record<string, unknown>
  return rest
}

/** Who can call it, from where it's mounted. */
function access(path: string): {
  tag: string
  security: Record<string, string[]>[]
} {
  if (path.startsWith("/api/spaces/"))
    return { tag: "space", security: [{ spaceKey: [] }, { session: [] }] }
  if (path.startsWith("/api/admin/") || path.startsWith("/api/studio/"))
    return { tag: "platform", security: [{ platformKey: [] }, { session: [] }] }
  if (path.startsWith("/api/account/") || path.startsWith("/api/me/"))
    return { tag: "account", security: [{ session: [] }] }
  return { tag: "public", security: [] }
}

/** "/api/spaces/:slug/sites/:id" → ["/api/spaces/{slug}/sites/{id}", ["slug", "id"]] */
function openApiPath(pattern: string): [string, string[]] {
  const names: string[] = []
  const path = pattern.replace(/:([A-Za-z][A-Za-z0-9]*)/g, (_, n: string) => {
    names.push(n)
    return `{${n}}`
  })
  return [path, names]
}

function operation(
  method: string,
  path: string,
  doc: string | undefined,
  tag: string,
  body?: ZodType
): Operation {
  const [, names] = openApiPath(path)
  const { security } = access(path)
  // The doc's line for this method ("GET /api/… → …"), else its first line.
  const lines = (doc ?? "").split("\n").filter(Boolean)
  const own = lines.find((l) => l.toUpperCase().includes(method))
  const summary = (own ?? lines[0] ?? `${method} ${path}`).trim()
  return {
    summary,
    description: lines.length > 1 ? lines.join("\n") : undefined,
    tags: [tag],
    parameters: names.length
      ? names.map((name) => ({
          name,
          in: "path" as const,
          required: true as const,
          schema: { type: "string" as const },
        }))
      : undefined,
    requestBody: body
      ? {
          required: true,
          content: { "application/json": { schema: jsonSchema(body) } },
        }
      : undefined,
    security,
    responses: {
      "200": { description: "OK" },
      ...(body
        ? { "400": { description: "The body doesn't match the schema" } }
        : {}),
      ...(security.length
        ? {
            "401": { description: "Not signed in, or an invalid API key" },
            "403": { description: "Signed in, but not allowed" },
          }
        : {}),
    },
  }
}

export function buildOpenApi({
  title,
  serverUrl,
  routes,
  modules,
}: {
  title: string
  serverUrl: string
  routes: DocumentedRoute[]
  modules: ModuleEndpoint[]
}) {
  const paths: Record<string, Record<string, Operation>> = {}
  const add = (
    method: string,
    pattern: string,
    doc: string | undefined,
    tag: string,
    body?: ZodType
  ) => {
    const [path] = openApiPath(pattern)
    ;(paths[path] ??= {})[method.toLowerCase()] = operation(
      method,
      pattern,
      doc,
      tag,
      body
    )
  }
  for (const r of routes) {
    if (!r.doc) continue
    const methods = r.methods === "*" ? ["GET", "POST"] : r.methods
    for (const m of methods)
      add(
        m,
        r.path,
        r.doc,
        access(r.path).tag,
        ["POST", "PUT", "PATCH"].includes(m) ? r.body : undefined
      )
  }
  for (const e of modules)
    for (const m of HTTP_METHODS) {
      const handler = e.handlers[m]
      if (typeof handler === "function")
        add(m, e.pattern, e.doc, e.module, handler.body)
    }

  return {
    openapi: "3.1.0",
    info: {
      title: `${title} API`,
      version: "1",
      description:
        "Space endpoints take a space API key (one space, one role); admin endpoints take a platform key. In the browser, the session cookie works instead.",
    },
    servers: [{ url: serverUrl }],
    components: {
      securitySchemes: {
        spaceKey: {
          type: "http",
          scheme: "bearer",
          description:
            "A space key from the space's Settings → API keys (grm_…).",
        },
        platformKey: {
          type: "http",
          scheme: "bearer",
          description: "A platform key from Studio → API keys (grm_…).",
        },
        session: {
          type: "apiKey",
          in: "cookie",
          name: "better-auth.session_token",
        },
      },
    },
    paths: Object.fromEntries(
      Object.entries(paths).sort(([a], [b]) => a.localeCompare(b))
    ),
  }
}
