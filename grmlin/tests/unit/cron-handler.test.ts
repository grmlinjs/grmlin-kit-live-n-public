import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("~grmcore/server/cron/run.server", () => ({
  runCronJob: vi.fn(async (job: string) => ({
    ok: true,
    job,
    ms: 1,
    result: null,
  })),
}))

// The handler reads the validated env; only CRON_SECRET matters here.
vi.mock("~grmcore/server/env.server", () => ({
  env: () => ({ CRON_SECRET: process.env.CRON_SECRET }),
}))

const { cronHandler } = await import("~grmcore/server/api/handlers/cron.server")

const call = (auth?: string) =>
  cronHandler(
    new Request("https://x.dev/api/cron/cleanup", {
      method: "POST",
      headers: auth ? { authorization: auth } : {},
    })
  )

afterEach(() => vi.unstubAllEnvs())

describe("POST /api/cron/<job>", () => {
  it("is off without CRON_SECRET", async () => {
    expect((await call("Bearer anything")).status).toBe(404)
  })

  it("is off with a short CRON_SECRET", async () => {
    vi.stubEnv("CRON_SECRET", "short")
    expect((await call("Bearer short")).status).toBe(404)
  })

  it("rejects a wrong or missing token", async () => {
    vi.stubEnv("CRON_SECRET", "a-long-enough-secret")
    expect((await call()).status).toBe(401)
    expect((await call("Bearer wrong-secret-of-same-l")).status).toBe(401)
  })

  it("runs the job with the right token", async () => {
    vi.stubEnv("CRON_SECRET", "a-long-enough-secret")
    const res = await call("Bearer a-long-enough-secret")
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ ok: true, job: "cleanup" })
  })
})
