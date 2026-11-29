import { describe, expect, it } from "vitest"

import { withTrailingSlash } from "~/lib/seo-url"

// Canonical tags and the sitemap name the address that answers 200. Prerendered
// pages are folders, and the host redirects /pricing to /pricing/.
describe("withTrailingSlash", () => {
  it("pages get the slash the host serves them with", () => {
    expect(withTrailingSlash("/pricing")).toBe("/pricing/")
    expect(withTrailingSlash("/blog/introducing-grmlin")).toBe("/blog/introducing-grmlin/")
  })

  it("the home page, pages that have one, and files stay as they are", () => {
    expect(withTrailingSlash("/")).toBe("/")
    expect(withTrailingSlash("/docs/")).toBe("/docs/")
    expect(withTrailingSlash("/blog/rss.xml")).toBe("/blog/rss.xml")
    expect(withTrailingSlash("/og-image.png")).toBe("/og-image.png")
  })

  it("keeps a query or a hash after the slash", () => {
    expect(withTrailingSlash("/pricing?plan=pro")).toBe("/pricing/?plan=pro")
    expect(withTrailingSlash("/docs/setup#install")).toBe("/docs/setup/#install")
  })
})
