import { describe, expect, it } from "vitest"

import { cronError, cronMatches, nextRun, parseCron } from "~grmcore/cron"

// 2026-11-22 is a Sunday.
const from = new Date("2026-11-22T14:10:30Z")
const next = (expr: string) => nextRun(expr, from)?.toISOString()

describe("cron", () => {
  it("finds the next run (UTC)", () => {
    expect(next("0 3 * * *")).toBe("2026-11-23T03:00:00.000Z")
    expect(next("*/15 * * * *")).toBe("2026-11-22T14:15:00.000Z")
    expect(next("0 9 * * 1")).toBe("2026-11-23T09:00:00.000Z")
    expect(next("30 8 1 * *")).toBe("2026-12-01T08:30:00.000Z")
    expect(next("@hourly")).toBe("2026-11-22T15:00:00.000Z")
  })

  it("treats 7 as Sunday", () => {
    expect(next("0 0 * * 7")).toBe("2026-11-29T00:00:00.000Z")
  })

  it("ORs day-of-month and weekday when both are set", () => {
    // the 13th, or any Friday → Friday 27th comes first
    expect(next("0 0 13 * 5")).toBe("2026-11-27T00:00:00.000Z")
  })

  it("matches only the exact minute", () => {
    const s = parseCron("0 3 * * *")
    expect(cronMatches(s, new Date("2026-11-23T03:00:00Z"))).toBe(true)
    expect(cronMatches(s, new Date("2026-11-23T03:01:00Z"))).toBe(false)
  })

  it("explains invalid expressions", () => {
    expect(cronError("0 3 * * *")).toBeNull()
    expect(cronError("61 * * * *")).toMatch(/outside 0-59/)
    expect(cronError("* * *")).toMatch(/5 fields/)
    expect(cronError("*/0 * * * *")).toMatch(/bad step/)
    expect(cronError("5-1 * * * *")).toMatch(/outside/)
    expect(cronError("MON * * * *")).not.toBeNull()
  })
})
