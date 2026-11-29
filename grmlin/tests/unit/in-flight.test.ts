import { describe, expect, it, vi } from "vitest"

import { inFlight } from "~/lib/in-flight"

describe("inFlight", () => {
  it("shares one request between callers at the same moment", async () => {
    const run = vi.fn(async () => "spaces")
    const [a, b] = await Promise.all([inFlight("k", run), inFlight("k", run)])
    expect([a, b]).toEqual(["spaces", "spaces"])
    expect(run).toHaveBeenCalledTimes(1)
  })

  it("asks again once the first one settled (nothing is cached)", async () => {
    const run = vi.fn(async () => 1)
    await inFlight("k2", run)
    await inFlight("k2", run)
    expect(run).toHaveBeenCalledTimes(2)
  })

  it("lets the next call retry after a failure", async () => {
    const fail = vi.fn(async () => {
      throw new Error("offline")
    })
    await expect(inFlight("k3", fail)).rejects.toThrow("offline")
    const ok = vi.fn(async () => "back")
    await expect(inFlight("k3", ok)).resolves.toBe("back")
  })
})
