// The dev-only Studio API answers only requests addressed to this machine by
// name, so a page that rebinds its domain to 127.0.0.1 can't use it.
import { describe, expect, it } from "vitest"

import { isLocalHost } from "~grmcore/vite-plugin"

describe("isLocalHost", () => {
  it("accepts this machine's own names, with or without a port", () => {
    for (const h of ["localhost:5173", "localhost", "127.0.0.1:5190", "[::1]:5173", "app.localhost:5173"])
      expect(isLocalHost(h), h).toBe(true)
  })
  it("refuses any other name, even one that resolves to 127.0.0.1", () => {
    for (const h of ["evil.example:5173", "localhost.evil.example", "127.0.0.1.nip.io", "", undefined])
      expect(isLocalHost(h), String(h)).toBe(false)
  })
})
