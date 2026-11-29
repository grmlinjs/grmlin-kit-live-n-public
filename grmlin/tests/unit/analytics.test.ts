import { describe, expect, it, vi } from "vitest"

vi.mock("~/config/public", () => ({ publicConfig: { integrations: {} } }))

import { isTrackedPath } from "~/features/growth/components/growth-analytics-script"

describe("analytics page views", () => {
  it("count website pages", () => {
    for (const p of [
      "/",
      "/pricing",
      "/blog/hello",
      "/docs/start",
      "/spaceship",
    ])
      expect(isTrackedPath(p)).toBe(true)
  })

  it("never count the app, Studio, portals or sign-in pages", () => {
    for (const p of [
      "/space",
      "/space/acme/sites",
      "/studio/users",
      "/account",
      "/portal/acme",
      "/invite/abc",
      "/login",
      "/signup",
      "/reset-password",
    ])
      expect(isTrackedPath(p)).toBe(false)
  })
})
