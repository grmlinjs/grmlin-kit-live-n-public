// ============================================================
// Read app/modules/* from disk (Node, no bundler, no execution)
// ============================================================
// Folder = URL (docs.grmlin.org/modules §4):
//   index.tsx      the folder's own URL
//   $param.tsx     a URL parameter (:param);  $.tsx = the rest of the URL (*)
//   _layout.tsx    wraps every page in its folder (and below)
//   other-name.tsx /other-name
// Every .ts/.tsx file in an area folder is a page or endpoint; helpers go in
// the module's components/ or server/ folders. Tests (*.test.ts) are ignored.
// ============================================================
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

import ts from "typescript"

import {
  API_AREAS,
  API_MOUNT,
  PAGE_AREAS,
  type ApiArea,
  type PageArea,
} from "./areas.ts"

export type PageNode =
  | { kind: "index"; file: string }
  | { kind: "route"; path: string; file: string }
  | { kind: "layout"; file: string; children: PageNode[] }
  | { kind: "prefix"; path: string; children: PageNode[] }

export type ApiEndpoint = {
  area: ApiArea
  /** e.g. "/api/spaces/:slug/sites/:id" */
  pattern: string
  /** Import path from app/modules/, without extension: "sites/api/space/$id" */
  importPath: string
  /** The comment at the top of the file: its description in /api/openapi.json. */
  doc: string
}

export type ScannedModule = {
  id: string
  /** module.ts → title / description (for Studio → Modules). */
  title?: string
  description?: string
  /** From module.ts (read without running it). */
  dependsOn: string[]
  /** module.ts → subdomains: true */
  subdomains: boolean
  /** module.ts → permissions: { site: ["create", …] } */
  permissions: Record<string, string[]>
  pages: Partial<Record<PageArea, PageNode[]>>
  api: ApiEndpoint[]
  hasSchema: boolean
  /** Has a server front door: server/index.server.ts */
  hasServer: boolean
}

export const modulesDir = (root: string) => join(root, "app/modules")

const isDir = (p: string) => existsSync(p) && statSync(p).isDirectory()
const CODE = /\.(tsx|ts)$/
const SEGMENT = /^(\$[a-zA-Z][a-zA-Z0-9]*|\$|[a-z0-9][a-z0-9-]*)$/

/** "$id" → ":id", "$" → "*", "new-site" → "new-site". Throws on anything else. */
export function urlSegment(name: string, where: string): string {
  if (!SEGMENT.test(name))
    throw new Error(
      `${where}: "${name}" isn't a URL name. Use lowercase-with-dashes, $param or $.`
    )
  if (name === "$") return "*"
  return name.startsWith("$") ? `:${name.slice(1)}` : name
}

function listCode(dir: string) {
  return readdirSync(dir)
    .filter(
      (f) => CODE.test(f) && !/\.test\.tsx?$/.test(f) && !f.endsWith(".d.ts")
    )
    .sort()
}

function listDirs(dir: string) {
  return readdirSync(dir)
    .filter((f) => isDir(join(dir, f)))
    .sort()
}

/** Pages in one folder (recursively), with files relative to app/. */
function pageTree(dir: string, appDir: string): PageNode[] {
  const where = relative(appDir, dir)
  const nodes: PageNode[] = []
  let layout: string | null = null
  for (const f of listCode(dir)) {
    const name = f.replace(CODE, "")
    const file = relative(appDir, join(dir, f))
    if (name === "_layout") layout = file
    else if (name === "index") nodes.push({ kind: "index", file })
    else nodes.push({ kind: "route", path: urlSegment(name, where), file })
  }
  for (const d of listDirs(dir)) {
    const children = pageTree(join(dir, d), appDir)
    if (children.length)
      nodes.push({ kind: "prefix", path: urlSegment(d, where), children })
  }
  return layout ? [{ kind: "layout", file: layout, children: nodes }] : nodes
}

/** The leading `//` comment lines of a file, joined ("" if none). */
export function headerComment(source: string): string {
  const lines: string[] = []
  for (const line of source.split("\n")) {
    const m = /^\s*\/\/ ?(.*)$/.exec(line)
    if (!m) break
    if (!/^[=─-]{6,}$/.test(m[1]!.trim())) lines.push(m[1]!.trimEnd())
  }
  return lines.join("\n").trim()
}

function apiEndpoints(
  dir: string,
  modulesRoot: string,
  area: ApiArea,
  base: string
): ApiEndpoint[] {
  const where = relative(modulesRoot, dir)
  const out: ApiEndpoint[] = []
  for (const f of listCode(dir)) {
    const name = f.replace(CODE, "")
    if (name.startsWith("_")) continue
    out.push({
      area,
      pattern: name === "index" ? base : `${base}/${urlSegment(name, where)}`,
      importPath: relative(modulesRoot, join(dir, name)),
      doc: headerComment(readFileSync(join(dir, f), "utf8")),
    })
  }
  for (const d of listDirs(dir))
    out.push(
      ...apiEndpoints(
        join(dir, d),
        modulesRoot,
        area,
        `${base}/${urlSegment(d, where)}`
      )
    )
  return out
}

/**
 * Most specific first, so …/sites/check wins over …/sites/:id:
 * per segment, a fixed name beats :param beats *.
 */
export function bySpecificity(a: ApiEndpoint, b: ApiEndpoint) {
  const rank = (s: string) => (s === "*" ? 2 : s.startsWith(":") ? 1 : 0)
  const as = a.pattern.split("/")
  const bs = b.pattern.split("/")
  for (let i = 0; i < Math.max(as.length, bs.length); i++) {
    if (as[i] === undefined) return -1
    if (bs[i] === undefined) return 1
    const d = rank(as[i]!) - rank(bs[i]!)
    if (d) return d
  }
  return a.pattern.localeCompare(b.pattern)
}

/** `dependsOn: [...]` and `id: "..."` from module.ts, by parsing (not running) it. */
export function readManifestFields(file: string): {
  id?: string
  title?: string
  description?: string
  dependsOn: string[]
  subdomains: boolean
  permissions: Record<string, string[]>
} {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true
  )
  let id: string | undefined
  let title: string | undefined
  let description: string | undefined
  let dependsOn: string[] = []
  let subdomains = false
  const permissions: Record<string, string[]> = {}
  const visit = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) {
      if (node.name.text === "id" && ts.isStringLiteral(node.initializer))
        id ??= node.initializer.text
      if (node.name.text === "title" && ts.isStringLiteral(node.initializer))
        title ??= node.initializer.text
      if (
        node.name.text === "description" &&
        ts.isStringLiteral(node.initializer)
      )
        description ??= node.initializer.text
      if (
        node.name.text === "dependsOn" &&
        ts.isArrayLiteralExpression(node.initializer)
      )
        dependsOn = node.initializer.elements
          .filter(ts.isStringLiteral)
          .map((e) => e.text)
      if (
        node.name.text === "subdomains" &&
        node.initializer.kind === ts.SyntaxKind.TrueKeyword
      )
        subdomains = true
      if (
        node.name.text === "permissions" &&
        ts.isObjectLiteralExpression(node.initializer)
      )
        for (const p of node.initializer.properties)
          if (
            ts.isPropertyAssignment(p) &&
            (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) &&
            ts.isArrayLiteralExpression(p.initializer)
          )
            permissions[p.name.text] = p.initializer.elements
              .filter(ts.isStringLiteral)
              .map((e) => e.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return { id, title, description, dependsOn, subdomains, permissions }
}

/** Every module folder under app/modules (enabled or not), sorted by id. */
export function scanModules(root: string): ScannedModule[] {
  const dir = modulesDir(root)
  const appDir = join(root, "app")
  if (!isDir(dir)) return []
  return listDirs(dir).map((id) => {
    const moduleDir = join(dir, id)
    const manifest = join(moduleDir, "module.ts")
    if (!existsSync(manifest))
      throw new Error(
        `app/modules/${id}: missing module.ts (see docs.grmlin.org/modules §5)`
      )
    const fields = readManifestFields(manifest)
    if (fields.id !== id)
      throw new Error(
        `app/modules/${id}/module.ts: id is "${fields.id ?? "(missing)"}", it must be "${id}" (the folder name)`
      )
    const pages: ScannedModule["pages"] = {}
    for (const area of PAGE_AREAS) {
      const areaDir = join(moduleDir, area)
      if (isDir(areaDir)) {
        const tree = pageTree(areaDir, appDir)
        if (tree.length) pages[area] = tree
      }
    }
    const api: ApiEndpoint[] = []
    for (const area of API_AREAS) {
      const areaDir = join(moduleDir, "api", area)
      if (isDir(areaDir))
        api.push(
          ...apiEndpoints(areaDir, dir, area, `${API_MOUNT[area]}/${id}`)
        )
    }
    api.sort(bySpecificity)
    return {
      id,
      title: fields.title,
      description: fields.description,
      dependsOn: fields.dependsOn,
      subdomains: fields.subdomains,
      permissions: fields.permissions,
      pages,
      api,
      hasSchema: existsSync(join(moduleDir, "schema.ts")),
      hasServer: existsSync(join(moduleDir, "server/index.server.ts")),
    }
  })
}
