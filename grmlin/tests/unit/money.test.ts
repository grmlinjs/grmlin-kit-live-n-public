// Money is integer cents (AGENTS.md rule 17); formatCents is the one place it
// becomes a display amount.
import { describe, expect, it } from "vitest"

import { formatCents } from "~ui/lib/money"

describe("formatCents", () => {
  it("shows whole amounts without decimals", () => {
    expect(formatCents(1200, "USD")).toBe("$12")
    expect(formatCents(10800, "USD")).toBe("$108")
  })
  it("shows cents when there are any", () => {
    expect(formatCents(1999, "USD")).toBe("$19.99")
    expect(formatCents(1205, "EUR")).toBe("€12.05")
  })
  it("counts in each currency's smallest unit (yen have no cents)", () => {
    expect(formatCents(1200, "JPY")).toBe("¥1,200")
    // Intl puts a non-breaking space after a currency code.
    expect(formatCents(1250, "KWD")).toBe("KWD\u00a01.250")
    expect(formatCents(1255, "KWD")).toBe("KWD\u00a01.255")
  })
  it("handles zero", () => {
    expect(formatCents(0, "USD")).toBe("$0")
  })
})
