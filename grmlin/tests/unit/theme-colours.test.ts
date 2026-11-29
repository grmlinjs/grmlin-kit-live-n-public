// Rule 35 (AGENTS.md): use theme tokens, never a palette colour. A hardcoded
// `bg-emerald-500` ignores dark mode and the owner's theme in app/app.css, and
// it fails silently: everything still renders. Status colours are tokens:
// success, warning (fills) / warning-text (text), destructive, info.
// Neutral greys (neutral, zinc…) are allowed for always-dark surfaces.
import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"

import { describe, expect, it } from "vitest"

const ROOT = join(import.meta.dirname, "../..")
const DIRS = ["app", "packages/ui"]
const HUES =
  "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
export const PALETTE = new RegExp(
  `(?<![\\w-])(?:[a-z]+:)*(?:bg|text|border|ring|fill|stroke|from|to|via|outline|decoration|shadow)-(?:${HUES})-\\d{2,3}\\b`,
  "g"
)

describe("theme colours", () => {
  it("components use theme tokens, not palette colours", () => {
    const problems: string[] = []
    for (const dir of DIRS) {
      for (const f of readdirSync(join(ROOT, dir), {
        recursive: true,
      }) as string[]) {
        if (!f.endsWith(".tsx")) continue
        const path = join(ROOT, dir, f)
        readFileSync(path, "utf8")
          .split("\n")
          .forEach((line, i) => {
            for (const m of line.matchAll(PALETTE))
              problems.push(`${relative(ROOT, path)}:${i + 1} ${m[0]}`)
          })
      }
    }
    expect(problems).toEqual([])
  })

  it("catches a palette colour", () => {
    expect(
      'className="bg-emerald-500 dark:text-amber-400"'.match(PALETTE)
    ).toEqual(["bg-emerald-500", "dark:text-amber-400"])
    expect(
      'className="bg-success text-neutral-400 prose-neutral"'.match(PALETTE)
    ).toBeNull()
  })
})
