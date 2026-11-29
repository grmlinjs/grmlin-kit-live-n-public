import { describe, expect, it } from "vitest"

import { safeRedirect } from "~/lib/redirect"

describe("safeRedirect", () => {
  it("keeps paths on this site", () => {
    expect(safeRedirect("/space/grmlin?tab=1#x")).toBe("/space/grmlin?tab=1#x")
    expect(safeRedirect("/studio")).toBe("/studio")
  })

  it("refuses anything that leaves the site", () => {
    for (const to of [
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "/\t/evil.example",
      "/\n/evil.example",
      "evil.example",
      "",
      null,
      undefined,
    ])
      expect(safeRedirect(to, "/fallback")).toBe("/fallback")
  })
})
