import { describe, expect, it } from "vitest"

import { importsOf } from "~grmcore/modules/check"

const specs = (text: string) =>
  importsOf(text).map(({ spec, typeOnly }) => [spec, typeOnly])

describe("importsOf (grm:check)", () => {
  it("finds the import forms a regex misses", () => {
    expect(
      specs(`
import {
  a, // don't
  b,
} from "~/modules/a"
import x, { "a-b" as c } from "~/modules/b"
import {d}from"~/modules/c"; import e from "~/modules/d"
const f = await import(\`~/modules/e\`)
export * from "~/modules/f"
import "~/modules/g"
`)
    ).toEqual([
      ["~/modules/a", false],
      ["~/modules/b", false],
      ["~/modules/c", false],
      ["~/modules/d", false],
      ["~/modules/e", false],
      ["~/modules/f", false],
      ["~/modules/g", false],
    ])
  })

  it("knows which imports vanish at build time", () => {
    expect(
      specs(`
import type { A } from "./a.server"
import { type B, type C } from "./b.server"
import { type D, e } from "./c.server"
export type { F } from "./d.server"
export { type G } from "./e.server"
`)
    ).toEqual([
      ["./a.server", true],
      ["./b.server", true],
      ["./c.server", false],
      ["./d.server", true],
      ["./e.server", true],
    ])
  })

  it("reports the line of each import", () => {
    expect(importsOf(`\n\nimport a from "x"`)[0]!.line).toBe(3)
  })
})
