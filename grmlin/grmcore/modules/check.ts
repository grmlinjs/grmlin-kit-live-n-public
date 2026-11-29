// ============================================================
// bun run grm:check: the boundary rules (docs.grmlin.org/modules §6)
// ============================================================
//  1. A module never imports another module's insides.
//  2. …only its front door (index.ts / server/index.server.ts), and only if
//     it's listed in dependsOn.
//  3. No dependency cycles (checked by the generator).
//  5. Browser code never imports server code.
//  6. Core never imports a module (only the generated registries).
//  7. packages/ui (the UI kit) imports nothing from the app.
//  + the generated registries match app/modules/* and grmlin.config.ts.
// (Rule 4, table ownership, follows from 1–2: a module's schema.ts is an insider.)
// ============================================================
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, normalize, relative } from "node:path"

import ts from "typescript"

import type { GrmlinConfig } from "../config.ts"
import { renderModuleFiles, validateModules } from "./generate.ts"
import { scanModules } from "./scan.ts"

export type Problem = { file: string; line: number; message: string }

const SOURCE_DIRS = ["app", "grmcore", "packages", "neon", "deploy"]
const ALIASES: Record<string, string> = {
  "~/": "app/",
  "~grmcore/": "grmcore/",
  "~ui/": "packages/ui/",
  "~neon/": "neon/",
}
type FoundImport = { spec: string; line: number; typeOnly: boolean }

/**
 * Every import of a file, read with the TypeScript parser (multi-line
 * imports, comments, `export * from`, `import()` all count). Type-only ones
 * (`import type`, `import { type A }`, `export type … from`) vanish at build
 * time, so they never pull server code into the browser.
 */
export function importsOf(text: string, fileName = "file.tsx"): FoundImport[] {
  const source = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.Latest,
    true
  )
  const found: FoundImport[] = []
  const add = (node: ts.Node, spec: ts.Expression, typeOnly: boolean) => {
    if (!ts.isStringLiteralLike(spec)) return
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
    found.push({ spec: spec.text, line: line + 1, typeOnly })
  }
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause
      const named = clause?.namedBindings
      const allTypes =
        !!clause &&
        (clause.isTypeOnly ||
          (!clause.name &&
            !!named &&
            ts.isNamedImports(named) &&
            named.elements.length > 0 &&
            named.elements.every((e) => e.isTypeOnly)))
      add(node, node.moduleSpecifier, allTypes)
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      const named = node.exportClause
      const allTypes =
        node.isTypeOnly ||
        (!!named &&
          ts.isNamedExports(named) &&
          named.elements.length > 0 &&
          named.elements.every((e) => e.isTypeOnly))
      add(node, node.moduleSpecifier, allTypes)
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0]
    ) {
      add(node, node.arguments[0], false)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

function walk(dir: string, out: string[] = []) {
  if (!existsSync(dir)) return out
  for (const f of readdirSync(dir)) {
    if (f === "node_modules" || f.startsWith(".")) continue
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (/\.(ts|tsx)$/.test(f) && !f.endsWith(".d.ts")) out.push(p)
  }
  return out
}

/** Import specifier → repo-relative path without extension, or null (packages). */
function resolveImport(spec: string, fromFile: string, root: string) {
  for (const [alias, dir] of Object.entries(ALIASES))
    if (spec.startsWith(alias))
      return normalize(dir + spec.slice(alias.length)).replace(
        /\.(tsx?|js)$/,
        ""
      )
  if (spec.startsWith("."))
    return relative(root, join(dirname(fromFile), spec)).replace(
      /\.(tsx?|js)$/,
      ""
    )
  return null
}

const moduleOf = (path: string) =>
  /^app\/modules\/([^/]+)\//.exec(path)?.[1] ?? null

const isGenerated = (path: string) => /\.generated(\.ts)?$/.test(path)

/** Server-side code: may use the database, secrets, grmcore/server/ and neon/. */
function isServerFile(path: string) {
  return (
    /\.server(\.tsx?)?$/.test(path) ||
    /^app\/modules\/[^/]+\/(server|api)\//.test(path) ||
    /^app\/modules\/[^/]+\/schema(\.ts)?$/.test(path) ||
    /^(core\/server|neon|deploy)\//.test(path)
  )
}

const FRONT_DOORS = (id: string) => [
  `app/modules/${id}/index`,
  `app/modules/${id}/server/index.server`,
]

export function checkModules(root: string, config: GrmlinConfig): Problem[] {
  const problems: Problem[] = []
  const modules = scanModules(root)
  const deps = new Map(modules.map((m) => [m.id, new Set(m.dependsOn)]))

  for (const message of validateModules(modules, config))
    problems.push({ file: "app/modules", line: 0, message })

  for (const [rel, content] of Object.entries(
    renderModuleFiles(modules, config)
  )) {
    const file = join(root, rel)
    if (!existsSync(file) || readFileSync(file, "utf8") !== content)
      problems.push({
        file: rel,
        line: 0,
        message:
          "Out of date. Run `bun run grm:modules` and commit the result.",
      })
  }

  for (const abs of SOURCE_DIRS.flatMap((d) => walk(join(root, d)))) {
    const file = relative(root, abs)
    if (isGenerated(file.replace(/\.tsx?$/, ""))) continue
    const text = readFileSync(abs, "utf8")
    const from = moduleOf(file)
    for (const { spec, line, typeOnly } of importsOf(text, abs)) {
      const resolved = resolveImport(spec, abs, root)
      if (!resolved) continue
      // "~/modules/notes" is the folder's index.ts: the front door.
      const target =
        /^app\/modules\/[^/]+$/.test(resolved) && !isGenerated(resolved)
          ? `${resolved}/index`
          : resolved
      const to = moduleOf(target + "/") ?? moduleOf(target)
      const say = (message: string) => problems.push({ file, line, message })

      if (from && to && to !== from) {
        if (!FRONT_DOORS(to).includes(target))
          say(
            `"${from}" imports the inside of "${to}" (${spec}). Use its front door: ~/modules/${to} (browser) or ~/modules/${to}/server/index.server (server), and export what you need there.`
          )
        else if (!deps.get(from)?.has(to))
          say(
            `"${from}" uses "${to}" but doesn't list it: add "${to}" to dependsOn in app/modules/${from}/module.ts.`
          )
      }
      if (!from && to && !isGenerated(target))
        say(
          `Core imports module "${to}" (${spec}). Core only loads modules through the generated registries; move this code into the module or make core generic.`
        )
      if (file.startsWith("packages/ui/") && !target.startsWith("packages/"))
        say(
          `The UI kit imports app code (${spec}). packages/ui must stand alone: pass it in as a prop (or through <UiBrand>), or move the component to app/shared.`
        )
      if (from && !typeOnly && !isServerFile(file) && isServerFile(target))
        say(
          `Browser code imports server code (${spec}). Call the module's API instead, or move this file into the module's server/ folder.`
        )
    }
  }
  return problems
}
