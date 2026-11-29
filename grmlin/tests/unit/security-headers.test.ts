import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { securityHeaders, withSecurityHeaders } from "~grmcore/security-headers"

describe("security headers", () => {
  it("adds missing headers and keeps the ones a response set", () => {
    const res = withSecurityHeaders(
      new Response("ok", { headers: { "X-Frame-Options": "DENY" } })
    )
    expect(res.headers.get("X-Frame-Options")).toBe("DENY")
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff")
  })

  it("copies responses with immutable headers", async () => {
    const original = Response.redirect("https://x.dev/", 302) // immutable
    const res = withSecurityHeaders(original)
    expect(res.status).toBe(302)
    expect(res.headers.get("Referrer-Policy")).toBeTruthy()
  })

  it("matches netlify.toml", () => {
    const toml = readFileSync("netlify.toml", "utf8")
    for (const [k, v] of Object.entries(securityHeaders))
      // A TOML string escapes its quotes (Permissions-Policy has some).
      expect(toml).toContain(`${k} = "${v.replace(/"/g, '\\"')}"`)
  })
})
