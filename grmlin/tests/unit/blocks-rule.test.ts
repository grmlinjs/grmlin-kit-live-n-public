// The blocks rule (docs.grmlin.org/website-and-content): website blocks import
// only what travels with them, so a block can be copied to another project.
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { importsOf } from "~grmcore/modules/check"

const DIR = join(import.meta.dirname, "../../app/features/website/components")

/** What a block may import (type-only imports of core config too). */
const ALLOWED = [
  /^react$/,
  /^react-dom$/,
  /^lucide-react$/,
  /^@tabler\/icons-react$/,
  /^~ui\//,
  /^~\/features\/website\/components\//,
  /^\.\.?\//, // its own folders (frame, home, parts…)
  /^~\/shared\/shared-(brand-logo|site-search-dialog)$/, // the brand logo, site search
  /^~\/features\/growth\//, // chat, analytics, consent
  /^~\/config\/(site|public)$/,
  /^~\/website\.css$/, // the website theme travels with the blocks
]
const TYPES_ONLY = [/^~grmcore\/config$/]

describe("website blocks", () => {
  it("import only primitives, the UI kit, config and their own helpers", () => {
    const problems: string[] = []
    for (const file of (
      readdirSync(DIR, { recursive: true }) as string[]
    ).filter((f) => f.endsWith(".tsx"))) {
      for (const { spec, line, typeOnly } of importsOf(
        readFileSync(join(DIR, file), "utf8"),
        file
      )) {
        // website-parts-link-shims.tsx is the one place that wraps react-router.
        if (
          file.endsWith("website-parts-link-shims.tsx") &&
          spec === "react-router"
        )
          continue
        if (ALLOWED.some((r) => r.test(spec))) continue
        if (typeOnly && TYPES_ONLY.some((r) => r.test(spec))) continue
        problems.push(`${file}:${line} imports ${spec}`)
      }
    }
    expect(problems).toEqual([])
  })
})
