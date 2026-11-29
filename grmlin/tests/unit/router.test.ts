import { describe, expect, it, vi } from "vitest"

import { handleApi } from "~grmcore/server/api/router.server"

const req = (path: string, method = "GET") =>
  new Request(`https://x.dev${path}`, { method })

describe("/api router", () => {
  it("404s unknown paths", async () => {
    const res = await handleApi(req("/api/nope"))
    expect(res.status).toBe(404)
    expect(res.headers.get("cache-control")).toBe("no-store")
  })

  it("405s the wrong method", async () => {
    expect((await handleApi(req("/api/health", "DELETE"))).status).toBe(405)
    expect((await handleApi(req("/api/webhooks/stripe"))).status).toBe(405)
  })

  it("allows HEAD wherever GET is allowed", async () => {
    const res = await handleApi(req("/api/spaces/grmlin/sites/check", "HEAD"))
    expect(res.status).not.toBe(405)
  })

  it("turns a thrown handler error into a 500 JSON response", async () => {
    // No DATABASE_URL in unit tests: the workspace query throws inside env().
    // On a live site (not DEV) that's a plain 500 that names no settings.
    vi.stubEnv("DEV", false)
    try {
      const res = await handleApi(req("/api/public/workspace/acme"))
      expect(res.status).toBe(500)
      expect(await res.json()).toEqual({ error: "Internal error" })
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it("in development, says a missing setting in plain words", async () => {
    const res = await handleApi(req("/api/public/workspace/acme"))
    expect(res.status).toBe(503)
    const body = (await res.json()) as { error: string; code: string }
    expect(body.code).toBe("NOT_SET_UP")
    expect(body.error).toMatch(/DATABASE_URL is missing.*grm:setup/)
  })
})
