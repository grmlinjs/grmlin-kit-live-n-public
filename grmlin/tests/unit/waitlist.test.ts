// The waitlist's small rules: where someone came from, CSV cells and the join form.
import { describe, expect, it } from "vitest"

import {
  cleanSource,
  csvCell,
  joinSchema,
} from "~/modules/waitlist/waitlist-entry-model"

describe("waitlist", () => {
  it("keeps ?ref= short and plain", () => {
    expect(cleanSource("Twitter")).toBe("twitter")
    expect(cleanSource(" news-letter_2 ")).toBe("news-letter_2")
    expect(cleanSource("<script>")).toBe("script")
    expect(cleanSource("x".repeat(60))).toHaveLength(40)
    expect(cleanSource("")).toBeNull()
    expect(cleanSource(null)).toBeNull()
  })

  it("never lets a CSV cell run as a formula", () => {
    expect(csvCell("ada@example.com")).toBe('"ada@example.com"')
    expect(csvCell('=HYPERLINK("http://x")')).toBe(
      '"\'=HYPERLINK(""http://x"")"'
    )
    for (const start of ["+", "-", "@", "\t"])
      expect(csvCell(`${start}1`)).toBe(`"'${start}1"`)
    expect(csvCell(null)).toBe('""')
  })

  it("lowercases and checks the email", () => {
    expect(joinSchema.parse({ email: "  Ada@Example.COM " }).email).toBe(
      "ada@example.com"
    )
    expect(joinSchema.safeParse({ email: "not-an-email" }).success).toBe(false)
  })
})
