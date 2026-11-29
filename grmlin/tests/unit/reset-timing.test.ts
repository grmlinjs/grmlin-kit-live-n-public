// A password reset answers in the same time for a known and an unknown email
// (rule 15): every request is held to RESET_FLOOR_MS in all.
import { describe, expect, it, vi } from "vitest"

vi.stubEnv("DATABASE_URL", "postgres://test@localhost/test")
vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32))
const { RESET_FLOOR_MS, resetDelay } =
  await import("~grmcore/server/auth/auth.server")

describe("resetDelay", () => {
  it("tops a quick reply (unknown email) up to the floor", () => {
    expect(resetDelay(1000, 1000 + 20)).toBe(RESET_FLOOR_MS - 20)
  })
  it("adds nothing once the floor has passed (slow email send)", () => {
    expect(resetDelay(1000, 1000 + RESET_FLOOR_MS + 300)).toBe(0)
  })
  it("adds nothing when the start wasn't seen", () => {
    expect(resetDelay(undefined, 5000)).toBe(0)
  })
})
