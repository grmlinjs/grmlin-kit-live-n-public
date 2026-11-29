import { describe, expect, it } from "vitest"

import { spaceApi, spacePath } from "~grmcore/modules/areas"
import { spaceSlugProblem, toSpaceSlug } from "~grmcore/spaces"
import { handleApi } from "~grmcore/server/api/router.server"
import { slugTaken } from "~grmcore/server/api/handlers/workspaces.server"

describe("space slugs", () => {
  it("accepts good slugs and refuses bad or reserved ones", () => {
    expect(spaceSlugProblem("grmlin")).toBeNull()
    expect(spaceSlugProblem("ab")).toBeNull()
    expect(spaceSlugProblem("a")).not.toBeNull()
    expect(spaceSlugProblem("x".repeat(40))).toBeNull()
    expect(spaceSlugProblem("-grmlin")).not.toBeNull()
    expect(spaceSlugProblem("Grmlin")).not.toBeNull()
    expect(spaceSlugProblem("x".repeat(41))).not.toBeNull()
    expect(spaceSlugProblem("new")).toBe("That address is reserved")
  })

  it("suggests a slug from a name", () => {
    expect(toSpaceSlug("Ada Owner")).toBe("ada-owner")
    expect(toSpaceSlug("  Café Zoë & Co. ")).toBe("cafe-zoe-co")
    expect(toSpaceSlug("x".repeat(60))).toHaveLength(40)
  })
})

describe("space URLs", () => {
  it("builds page and API paths from one mount point", () => {
    expect(spacePath("grmlin")).toBe("/space/grmlin")
    expect(spacePath("grmlin", "sites", "123")).toBe("/space/grmlin/sites/123")
    expect(spacePath("grmlin", "/billing/")).toBe("/space/grmlin/billing")
    expect(spaceApi("grmlin", "billing/portal")).toBe(
      "/api/spaces/grmlin/billing/portal"
    )
  })
})

describe("space API routes", () => {
  it("exist, and never answer without auth", async () => {
    for (const path of [
      "/api/spaces/grmlin/billing",
      "/api/spaces/grmlin/sites",
      "/api/spaces/grmlin/sites/check",
    ]) {
      // Unit tests have no database, so auth fails closed (401/500), never 200.
      const res = await handleApi(new Request(`https://x.dev${path}`))
      expect(res.status, path).not.toBe(404)
      expect(res.ok, path).toBe(false)
    }
  })

  it("405s the wrong method on a :slug route, with Allow", async () => {
    const res = await handleApi(
      new Request("https://x.dev/api/spaces/grmlin/billing/portal")
    )
    expect(res.status).toBe(405)
    expect(res.headers.get("allow")).toBe("POST")
  })
})

describe("a first space's address", () => {
  // Two people called "Lee Leaving": the second gets lee-leaving-<random>,
  // whichever check (Grmlin's or Better Auth's) says the address is taken.
  it("tries another address when either check says it's taken", () => {
    expect(slugTaken({ body: { code: "SLUG_TAKEN" } })).toBe(true)
    expect(slugTaken({ body: { code: "ORGANIZATION_ALREADY_EXISTS" } })).toBe(
      true
    )
    expect(slugTaken({ body: { code: "UNAUTHORIZED" } })).toBe(false)
    expect(slugTaken(new Error("db down"))).toBe(false)
  })
})
