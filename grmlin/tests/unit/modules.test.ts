import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

import { afterEach, describe, expect, it } from "vitest"

import type { GrmlinConfig } from "~grmcore/config"
import { compilePattern } from "~grmcore/modules/api"
import { checkModules } from "~grmcore/modules/check"
import { syncModules, validateModules } from "~grmcore/modules/generate"
import { scanModules, type ScannedModule } from "~grmcore/modules/scan"
import { resolveModuleEndpoint } from "~grmcore/server/api/router.server"

const roots: string[] = []
afterEach(() => {
  for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true })
})

const config = (modules: Record<string, boolean> = {}) =>
  ({ modules }) as unknown as GrmlinConfig

/** A throwaway project: { "app/modules/notes/module.ts": "…" } */
function project(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "grmlin-modules-"))
  roots.push(root)
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true })
    writeFileSync(join(root, rel), content)
  }
  return root
}

const manifest = (id: string, dependsOn: string[] = []) =>
  `import { defineModule } from "~grmcore/modules/define"
export default defineModule({ id: "${id}", title: "${id}", description: "", dependsOn: ${JSON.stringify(dependsOn)} })`

const notes = {
  "app/modules/notes/module.ts": manifest("notes"),
  "app/modules/notes/space/_layout.tsx": "",
  "app/modules/notes/space/index.tsx": "",
  "app/modules/notes/space/$id.tsx": "",
  "app/modules/notes/space/archive/index.tsx": "",
  "app/modules/notes/studio/index.tsx": "",
  "app/modules/notes/api/space/index.ts": "",
  "app/modules/notes/api/space/$id.ts": "",
  "app/modules/notes/api/public/feed.ts": "",
  "app/modules/notes/schema.ts": "",
  "app/modules/notes/index.ts": "export const x = 1",
  "app/modules/notes/server/index.server.ts": "export const y = 1",
  "app/modules/notes/server/store.server.ts": "",
  "app/modules/notes/components/card.tsx": "",
}

describe("scanModules: folder = URL", () => {
  it("reads pages, layouts, params and API endpoints", () => {
    const [m] = scanModules(project(notes))
    expect(m!.id).toBe("notes")
    expect(m!.hasSchema).toBe(true)
    expect(m!.pages.space).toEqual([
      {
        kind: "layout",
        file: "modules/notes/space/_layout.tsx",
        children: [
          { kind: "route", path: ":id", file: "modules/notes/space/$id.tsx" },
          { kind: "index", file: "modules/notes/space/index.tsx" },
          {
            kind: "prefix",
            path: "archive",
            children: [
              { kind: "index", file: "modules/notes/space/archive/index.tsx" },
            ],
          },
        ],
      },
    ])
    expect(m!.pages.studio).toEqual([
      { kind: "index", file: "modules/notes/studio/index.tsx" },
    ])
    expect(m!.api.map((e) => [e.area, e.pattern, e.importPath])).toEqual([
      ["public", "/api/public/notes/feed", "notes/api/public/feed"],
      ["space", "/api/spaces/:slug/notes", "notes/api/space/index"],
      ["space", "/api/spaces/:slug/notes/:id", "notes/api/space/$id"],
    ])
  })

  it("puts fixed names before :params, so /check isn't taken for an id", () => {
    const [m] = scanModules(
      project({ ...notes, "app/modules/notes/api/space/check.ts": "" })
    )
    const order = m!.api.map((e) => e.pattern)
    expect(order.indexOf("/api/spaces/:slug/notes/check")).toBeLessThan(
      order.indexOf("/api/spaces/:slug/notes/:id")
    )
  })

  it("explains bad names and a manifest id that doesn't match the folder", () => {
    expect(() =>
      scanModules(
        project({ ...notes, "app/modules/notes/space/Bad_Name.tsx": "" })
      )
    ).toThrow(/isn't a URL name/)
    expect(() =>
      scanModules(project({ "app/modules/notes/module.ts": manifest("other") }))
    ).toThrow(/must be "notes"/)
  })
})

describe("validateModules", () => {
  const mod = (
    id: string,
    dependsOn: string[] = [],
    api: string[] = [],
    subdomains = false
  ) =>
    ({
      id,
      dependsOn,
      subdomains,
      hasServer: subdomains,
      permissions: {},
      pages: {},
      hasSchema: false,
      api: api.map((pattern) => ({
        area: "space",
        pattern,
        importPath: `${id}/x`,
      })),
    }) as ScannedModule

  it("accepts a clean set", () => {
    expect(validateModules([mod("a"), mod("b", ["a"])], config())).toEqual([])
  })

  it("names every problem", () => {
    const problems = validateModules(
      [
        mod("auth"),
        mod("a", ["missing"]),
        mod("b", ["off"]),
        mod("off"),
        mod("x", ["y"]),
        mod("y", ["x"]),
        mod("p", [], ["/api/p/:id"]),
        mod("q", [], ["/api/p/:slug"]),
        mod("s1", [], [], true),
        mod("s2", [], [], true),
      ],
      config({ off: false })
    ).join("\n")
    expect(problems).toMatch(/"auth" is reserved/)
    expect(problems).toMatch(/depends on "missing", which doesn't exist/)
    expect(problems).toMatch(/depends on "off", which is off/)
    expect(problems).toMatch(/circle: x → y → x/)
    expect(problems).toMatch(/defined twice/)
    expect(problems).toMatch(/Only one module can answer subdomains/)
  })

  it("checks roles against the permissions modules declare", () => {
    const sites = {
      ...mod("sites"),
      permissions: { site: ["create", "publish"] },
    }
    const withRoles = (roles: object) =>
      ({ modules: {}, roles }) as unknown as GrmlinConfig
    const owner = { label: "Owner", can: "*" }
    expect(
      validateModules(
        [sites],
        withRoles({
          owner,
          admin: { label: "A", can: ["site:*", "member:invite"] },
        })
      )
    ).toEqual([])
    // Still fine with the module off: roles don't need editing.
    expect(
      validateModules([sites], {
        modules: { sites: false },
        roles: { owner, m: { label: "M", can: ["site:publish"] } },
      } as unknown as GrmlinConfig)
    ).toEqual([])
    const problems = validateModules(
      [sites, { ...mod("bad"), permissions: { member: ["x"] } }],
      withRoles({
        admin: { label: "A", can: ["site:fly", "blog:*", "member"] },
      })
    ).join("\n")
    expect(problems).toMatch(/needs an "owner" role/)
    expect(problems).toMatch(/"site" only has: create, publish/)
    expect(problems).toMatch(/no module declares "blog"/)
    expect(problems).toMatch(/grants "member"/)
    expect(problems).toMatch(/permissions.member belongs to core/)
  })
})

describe("syncModules", () => {
  it("writes registries for enabled modules only", () => {
    const root = project({
      ...notes,
      "app/modules/extra/module.ts": manifest("extra"),
      "app/modules/extra/space/index.tsx": "",
    })
    syncModules(root, config({ extra: false }))
    const read = (f: string) =>
      readFileSync(join(root, "app/modules", f), "utf8")
    expect(read("registry.generated.ts")).toContain(
      'import notes from "./notes/module"'
    )
    expect(read("registry.generated.ts")).not.toContain("extra")
    expect(read("registry.server.generated.ts")).toContain(
      'pattern: "/api/spaces/:slug/notes/:id"'
    )
    expect(read("schema.generated.ts")).toContain(
      'export * from "./notes/schema"'
    )
    expect(read("routes.generated.ts")).not.toContain("extra")
    expect(read("registry.server.generated.ts")).toMatch(
      /subdomainHandler: SubdomainHandler \| null =\s+null/
    )
    // Nothing changed → nothing written.
    expect(syncModules(root, config({ extra: false }))).toEqual([])
  })

  it("keeps a switched-off module's tables in the schema (no DROP TABLE)", () => {
    const root = project({
      ...notes,
      "app/modules/extra/module.ts": manifest("extra"),
      "app/modules/extra/schema.ts": "export {}",
    })
    syncModules(root, config({ extra: false }))
    expect(
      readFileSync(join(root, "app/modules/schema.generated.ts"), "utf8")
    ).toContain('export * from "./extra/schema"')
  })
})

describe("subdomains", () => {
  it("wires the claiming module's front door into the registry", () => {
    const root = project({
      ...notes,
      "app/modules/notes/module.ts": manifest("notes").replace(
        'description: ""',
        'description: "", subdomains: true'
      ),
    })
    const [m] = scanModules(root)
    expect(m!.subdomains).toBe(true)
    syncModules(root, config())
    expect(
      readFileSync(
        join(root, "app/modules/registry.server.generated.ts"),
        "utf8"
      )
    ).toContain('moduleServers["notes"]?.serveSubdomain')
  })
})

describe("checkModules: boundary rules", () => {
  function check(extra: Record<string, string>, modules = {}) {
    const root = project({
      ...notes,
      "app/modules/tags/module.ts": manifest("tags", ["notes"]),
      ...extra,
    })
    syncModules(root, config(modules))
    return checkModules(root, config(modules)).map(
      (p) => `${p.file}: ${p.message}`
    )
  }

  it("passes front-door imports of declared dependencies", () => {
    expect(
      check({
        "app/modules/tags/space/index.tsx":
          'import { x } from "~/modules/notes"',
        "app/modules/tags/server/a.server.ts":
          'import { y } from "~/modules/notes/server/index.server"',
      })
    ).toEqual([])
  })

  it("rule 1–2: no insides, and dependencies must be declared", () => {
    const problems = check({
      "app/modules/tags/space/index.tsx":
        'import { Card } from "~/modules/notes/components/card"',
      "app/modules/notes/space/other.tsx": 'import { z } from "~/modules/tags"',
      "app/modules/tags/index.ts": "export {}",
    }).join("\n")
    expect(problems).toMatch(/"tags" imports the inside of "notes"/)
    expect(problems).toMatch(/add "tags" to dependsOn/)
  })

  it("rule 5: browser code can't import server code (types are fine)", () => {
    const problems = check({
      "app/modules/notes/space/a.tsx":
        'import { s } from "../server/store.server"',
      "app/modules/notes/space/b.tsx":
        'import type { S } from "../server/store.server"',
      "app/modules/notes/space/c.tsx": 'import { db } from "~neon/db.server"',
    })
    expect(problems.filter((p) => p.includes("Browser code"))).toHaveLength(2)
    expect(problems.join("\n")).not.toMatch(/space\/b\.tsx/)
  })

  it("rule 6: core can't import a module; only the registries", () => {
    const problems = check({
      "grmcore/server/thing.ts": 'import { x } from "~/modules/notes"',
      "grmcore/server/ok.ts":
        'import { moduleEndpoints } from "~/modules/registry.server.generated"',
    }).join("\n")
    expect(problems).toMatch(/server\/thing\.ts: Core imports module "notes"/)
    expect(problems).not.toMatch(/ok\.ts/)
  })

  it("rule 7: the UI kit imports nothing from the app", () => {
    const problems = check({
      "packages/ui/bad.tsx": 'import { siteConfig } from "~/config/site"',
      "packages/ui/ok.tsx": 'import { cn } from "~ui/lib/utils"',
    }).join("\n")
    expect(problems).toMatch(
      /packages\/ui\/bad\.tsx: The UI kit imports app code/
    )
    expect(problems).not.toMatch(/ok\.tsx/)
  })

  it("flags stale registries", () => {
    const root = project(notes)
    syncModules(root, config())
    writeFileSync(join(root, "app/modules/notes/space/new-page.tsx"), "")
    expect(
      checkModules(root, config())
        .map((p) => p.message)
        .join()
    ).toMatch(/Out of date/)
  })
})

describe("module API dispatch", () => {
  it("matches params and methods", async () => {
    expect(compilePattern("/api/notes/:id")("/api/notes/a%20b")).toEqual({
      id: "a b",
    })
    expect(compilePattern("/api/notes/:id")("/api/notes/1/x")).toBeNull()
    expect(compilePattern("/api/notes")("/api/notes/")).toEqual({})

    const endpoints = [
      {
        module: "notes",
        area: "space",
        pattern: "/api/notes/:id",
        handlers: {
          GET: (_r: Request, { params }: { params: Record<string, string> }) =>
            Response.json(params),
        },
      },
    ]
    const found = resolveModuleEndpoint(endpoints, "/api/notes/7", "HEAD")
    expect("run" in found).toBe(true)
    if ("run" in found)
      expect(await (await found.run(new Request("http://x"))).json()).toEqual({
        id: "7",
      })
    expect(resolveModuleEndpoint(endpoints, "/api/notes/7", "DELETE")).toEqual({
      status: 405,
      allow: "GET, HEAD",
    })
    expect(resolveModuleEndpoint(endpoints, "/api/other", "GET")).toEqual({
      status: 404,
    })
  })
})
