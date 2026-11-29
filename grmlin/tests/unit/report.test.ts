import { afterEach, describe, expect, it, vi } from "vitest"

import grmlinConfig from "~grmcore/current"
import {
  reportError,
  sendToSentry,
} from "~grmcore/server/monitoring/report.server"

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function captureFetch(status = 200) {
  const calls: { url: string; body: string }[] = []
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, body: String(init.body) })
      return new Response("{}", { status })
    })
  )
  return calls
}

describe("Sentry reporter", () => {
  it("does nothing without a DSN", async () => {
    const calls = captureFetch()
    await reportError(new Error("x"))
    expect(calls).toHaveLength(0)
    expect((await sendToSentry(new Error("x"))).ok).toBe(false)
  })

  it("sends nothing when grmlin.config.ts switches errors off", async () => {
    vi.stubEnv("SENTRY_DSN", "https://abc123@o1.ingest.sentry.io/42")
    const integrations = grmlinConfig.integrations
    const was = integrations.errors
    integrations.errors = false
    try {
      const calls = captureFetch()
      await reportError(new Error("x"))
      expect(calls).toHaveLength(0)
    } finally {
      integrations.errors = was
    }
  })

  it("sends an envelope with the error chain, minus secrets", async () => {
    vi.stubEnv("SENTRY_DSN", "https://abc123@o1.ingest.sentry.io/42")
    const calls = captureFetch()
    const error = new Error("outer", { cause: new TypeError("inner") })
    const result = await sendToSentry(error, {
      request: new Request("https://x.dev/api/thing?token=secret", {
        method: "POST",
        headers: { "user-agent": "test", cookie: "session=1" },
      }),
      tags: { area: "api" },
      userId: "u1",
    })

    expect(result.ok).toBe(true)
    expect(calls[0]!.url).toBe(
      "https://o1.ingest.sentry.io/api/42/envelope/?sentry_key=abc123&sentry_version=7"
    )
    const [header, item, payload] = calls[0]!.body.split("\n")
    expect(JSON.parse(header!).dsn).toContain("abc123@")
    expect(JSON.parse(item!).type).toBe("event")
    const event = JSON.parse(payload!)
    // Sentry wants the outermost error last.
    expect(
      event.exception.values.map((v: { value: string }) => v.value)
    ).toEqual(["inner", "outer"])
    expect(event.request.url).toBe("https://x.dev/api/thing")
    expect(event.request.headers).toEqual({ "user-agent": "test" })
    expect(event.tags).toMatchObject({ area: "api" })
    expect(event.user).toEqual({ id: "u1" })
  })

  it("never throws when Sentry is down", async () => {
    vi.stubEnv("SENTRY_DSN", "https://abc@o1.ingest.sentry.io/42")
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down")
      })
    )
    await expect(reportError(new Error("x"))).resolves.toBeUndefined()
  })
})
