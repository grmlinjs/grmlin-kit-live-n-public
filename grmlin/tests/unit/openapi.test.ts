import { describe, expect, it } from "vitest"
import { z } from "zod"

import { buildOpenApi } from "~grmcore/server/api/openapi.server"

const noop = () => new Response()
const withBody = Object.assign(() => new Response(), {
  body: z.object({
    name: z.string().min(1),
    published: z.boolean().optional(),
  }),
})

describe("buildOpenApi", () => {
  const doc = buildOpenApi({
    title: "Acme",
    serverUrl: "https://acme.com",
    routes: [
      { methods: ["GET"], path: "/api/health", doc: "GET /api/health → ok" },
      { methods: "*", path: "/api/auth/*" }, // no doc: internal
      {
        methods: ["GET", "POST"],
        path: "/api/spaces/:slug/api-keys",
        doc: "GET → list\nPOST → create",
        body: z.object({ name: z.string(), role: z.string().optional() }),
      },
    ],
    modules: [
      {
        module: "sites",
        area: "space",
        pattern: "/api/spaces/:slug/sites/:id",
        handlers: { GET: noop, PUT: withBody, DELETE: noop, helper: 1 },
        doc: "GET | PUT | DELETE /api/spaces/<slug>/sites/:id",
      },
    ],
  })

  it("lists documented core routes and every module method", () => {
    expect(Object.keys(doc.paths)).toEqual([
      "/api/health",
      "/api/spaces/{slug}/api-keys",
      "/api/spaces/{slug}/sites/{id}",
    ])
    expect(Object.keys(doc.paths["/api/spaces/{slug}/sites/{id}"]!)).toEqual([
      "get",
      "put",
      "delete",
    ])
  })

  it("adds path params, tags and the right auth", () => {
    const op = doc.paths["/api/spaces/{slug}/sites/{id}"]!.get!
    expect(op.parameters?.map((p) => p.name)).toEqual(["slug", "id"])
    expect(op.tags).toEqual(["sites"])
    expect(op.security).toEqual([{ spaceKey: [] }, { session: [] }])
    expect(doc.paths["/api/health"]!.get!.security).toEqual([])
  })

  it("picks each method's own line of the doc", () => {
    const keys = doc.paths["/api/spaces/{slug}/api-keys"]!
    expect(keys.get!.summary).toBe("GET → list")
    expect(keys.post!.summary).toBe("POST → create")
  })

  it("describes the body a handler checks", () => {
    const put = doc.paths["/api/spaces/{slug}/sites/{id}"]!.put!
    expect(put.requestBody?.content["application/json"].schema).toMatchObject({
      type: "object",
      properties: { name: { type: "string", minLength: 1 } },
      required: ["name"],
    })
    expect(put.responses["400"]).toBeDefined()
    expect(doc.paths["/api/spaces/{slug}/sites/{id}"]!.get!.requestBody).toBe(
      undefined
    )
  })

  it("describes a core route's body on its writes only", () => {
    const keys = doc.paths["/api/spaces/{slug}/api-keys"]!
    expect(
      keys.post!.requestBody?.content["application/json"].schema
    ).toMatchObject({
      properties: { name: { type: "string" } },
      required: ["name"],
    })
    expect(keys.get!.requestBody).toBe(undefined)
  })
})
