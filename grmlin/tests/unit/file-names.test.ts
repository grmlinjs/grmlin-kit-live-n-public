// The file-name rule (AGENTS.md rule 56, docs.grmlin.org/rules): {prefix}-{noun}-{does}.
// The prefix mirrors the folders, so `auth-` finds the whole auth domain and
// `website-home-` one page of the website; the last word says the file's job, so
// `*-dialog.tsx` finds every dialog. Names a tool decides are left alone: stock
// shadcn files, module page files (their path is the URL) and framework files.
import { readdirSync } from "node:fs"
import { join, relative, sep } from "node:path"

import { describe, expect, it } from "vitest"

const APP = join(import.meta.dirname, "../../app")
const UI = join(import.meta.dirname, "../../packages/ui")

/** The last word of a component file: its job. Add a word here when a new kind of file appears. */
export const DOES = [
  "page",
  "layout",
  "section",
  "header",
  "nav",
  "menu",
  "card",
  "form",
  "field",
  "button",
  "dialog",
  "banner",
  "badge",
  "panel",
  "table",
  "list",
  "item",
  "thread",
  "editor",
  "picker",
  "preview",
  "pager",
  "toggle",
  "widget",
  "script",
  "pattern",
  "divider",
  "logo",
  "dot",
  "gate",
  "loading",
  "feedback",
  "provider",
  "parts",
  "shims",
  "redirect",
] as const
/** A size variant may follow the job word: shared-fullscreen-dialog-large. */
const VARIANT = ["large", "small"]

/** Files whose names the framework or a tool decides. */
const FIXED = new Set([
  "module.ts",
  "schema.ts",
  "index.ts",
  "index.server.ts",
  "README.md",
])
/** Module folders whose file paths are URLs (index.tsx, $id.tsx). */
const PAGE_FOLDERS = new Set([
  "space",
  "studio",
  "public",
  "portal",
  "account",
  "api",
])

const walk = (dir: string): string[] =>
  (readdirSync(dir, { recursive: true }) as string[])
    .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith(".generated.ts"))
    .map((f) => join(dir, f))

/** The prefix a file must start with, or null when the file is exempt. */
export function expectedPrefix(path: string): string | null {
  const parts = relative(join(APP, ".."), path).split(sep)
  const file = parts.at(-1)!
  if (FIXED.has(file) || /^use-/.test(file)) return null
  const dirs = parts.slice(0, -1)
  const [top, layer, domain, ...rest] = dirs
  if (top === "packages") return dirs[2] === "shared" ? "shared" : null
  if (layer === "routes") return domain ?? null
  if (layer === "shell" || layer === "shared") return dirs.slice(1).join("-")
  if (layer === "features" && domain) {
    return [domain, ...rest.filter((d) => d !== "components")].join("-")
  }
  if (layer === "modules" && domain) {
    if (rest[0] && PAGE_FOLDERS.has(rest[0])) return null
    return [
      domain,
      ...rest.filter((d) => d !== "components" && d !== "server"),
    ].join("-")
  }
  return null
}

/** What's wrong with a file's name, or null when it follows the rule. */
export function nameProblem(path: string): string | null {
  const prefix = expectedPrefix(path)
  if (prefix === null) return null
  const name = path
    .split(sep)
    .at(-1)!
    .replace(/(\.server)?\.(ts|tsx)$/, "")
  if (name !== prefix && !name.startsWith(prefix + "-"))
    return `should start with "${prefix}-"`
  if (!path.endsWith(".tsx")) return null
  const words = name.split("-")
  const last = VARIANT.includes(words.at(-1)!) ? words.at(-2)! : words.at(-1)!
  const does = last.replace(/s$/, "")
  if (!DOES.includes(last as never) && !DOES.includes(does as never))
    return `should end with what it does (${DOES.slice(0, 8).join(", ")}…), not "${last}"`
  return null
}

describe("file names", () => {
  it("follow {prefix}-{noun}-{does}", () => {
    const problems = [...walk(APP), ...walk(join(UI, "shared"))]
      .map((f) => [relative(join(APP, ".."), f), nameProblem(f)] as const)
      .filter(([, p]) => p)
      .map(([f, p]) => `${f}: ${p}`)
    expect(problems).toEqual([])
  })

  it("catches a name that breaks the rule", () => {
    expect(
      nameProblem(join(APP, "features/auth/components/login-form.tsx"))
    ).toMatch(/auth-/)
    expect(
      nameProblem(join(APP, "features/auth/components/auth-login.tsx"))
    ).toMatch(/does/)
    expect(
      nameProblem(
        join(APP, "features/website/components/home/website-hero-section.tsx")
      )
    ).toMatch(/website-home-/)
    expect(
      nameProblem(join(APP, "features/auth/components/auth-login-form.tsx"))
    ).toBeNull()
    expect(nameProblem(join(APP, "modules/support/space/$id.tsx"))).toBeNull()
  })
})
