import { afterEach, describe, expect, it, vi } from "vitest"

// Only HOST_HEADER matters here; the module registry isn't needed.
vi.mock("~grmcore/server/env.server", () => ({
  env: () => ({ HOST_HEADER: process.env.HOST_HEADER }),
}))
vi.mock("~/modules/registry.server.generated", () => ({
  subdomainHandler: undefined,
}))

const { requestHost } = await import("~grmcore/server/hosts.server")

const req = (headers: Record<string, string>) =>
  new Request("https://acme.com/", { headers })

afterEach(() => {
  delete process.env.HOST_HEADER
})

describe("requestHost", () => {
  it("reads Host and ignores x-forwarded-host, which a client can set", () => {
    expect(
      requestHost(
        req({ host: "acme.com", "x-forwarded-host": "jane.acme.com" })
      )
    ).toBe("acme.com")
  })

  it("falls back to the URL's host", () => {
    expect(requestHost(req({}))).toBe("acme.com")
  })

  it("reads the header named in HOST_HEADER, behind a proxy that rewrites Host", () => {
    process.env.HOST_HEADER = "X-Forwarded-Host"
    expect(
      requestHost(
        req({ host: "app:3000", "x-forwarded-host": "jane.acme.com" })
      )
    ).toBe("jane.acme.com")
    expect(requestHost(req({ host: "acme.com" }))).toBe("acme.com")
  })
})
