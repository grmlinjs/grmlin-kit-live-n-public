// ============================================================
// Content scanner (Node, build + dev): reads content/ for every tool
// ============================================================
// Used by:
//   - the Grmlin Vite plugin → `virtual:grmlin/content` (index) and
//     `virtual:grmlin/search` (plain text for ⌘K), so pages never have to
//     bundle every MDX file just to list them
//   - react-router.config.ts → which URLs to prerender
//   - app/routes.ts         → one route per legal page
// Frontmatter is validated against the collection's fields; problems fail
// the build with the file name and the field.
// ============================================================

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"

import { parse as parseYaml } from "yaml"
import { z } from "zod"

import type {
  ContentCollection,
  ContentField,
  GrmlinConfig,
  GrmlinContent,
} from "./config.ts"

export type CollectionName = keyof GrmlinContent

export type ContentEntry = {
  collection: CollectionName
  /** Path inside the collection without extension; "" for an index file. */
  slug: string
  url: string
  /** Repo-relative path, e.g. "content/docs/guides/auth.mdx" (matches import.meta.glob keys). */
  file: string
  frontmatter: Record<string, unknown> & { title: string }
}

export type DocsNavItem = { title: string; url: string; icon?: string }
export type DocsNavSection = {
  title: string
  icon?: string
  items: DocsNavItem[]
}

export type ContentIndex = {
  entries: ContentEntry[]
  docsNav: DocsNavSection[]
}

export type SearchDocument = {
  id: string
  url: string
  title: string
  collection: CollectionName
  section?: string
  text: string
}

const fieldSchema = (field: ContentField) => {
  const base = {
    string: z.string(),
    text: z.string(),
    image: z.string(),
    icon: z.string(),
    // YAML turns 2026-11-22 into a Date; keep it as the ISO day string.
    date: z
      .union([
        z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD"),
        z.date(),
      ])
      .transform((v) =>
        typeof v === "string" ? v : v.toISOString().slice(0, 10)
      ),
    number: z.number(),
    boolean: z.boolean(),
    list: z.array(z.string()),
  }[field.type]
  return field.required ? base : base.optional()
}

export function collectionSchema(collection: ContentCollection) {
  const shape = Object.fromEntries(
    Object.entries(collection.fields).map(([k, f]) => [k, fieldSchema(f)])
  )
  return z.object({ ...shape, title: z.string().min(1) }).passthrough()
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

function readMdx(file: string) {
  const source = readFileSync(file, "utf8")
  const match = source.match(FRONTMATTER)
  let data: unknown = {}
  try {
    data = (match ? parseYaml(match[1]) : {}) ?? {}
  } catch (e) {
    // Usually an unquoted value containing ": ". Quote it.
    throw new Error(
      `[grmlin] Invalid YAML frontmatter in ${file}: ${(e as Error).message.split("\n")[0]}`
    )
  }
  return {
    data,
    body: match ? source.slice(match[0].length) : source,
  }
}

/** "1.getting-started" → "getting-started" (numeric prefixes only order things). */
const clean = (segment: string) => segment.replace(/^\d+\./, "")

const titleCase = (s: string) =>
  s.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())

function joinUrl(route: string, slug: string) {
  const url = [route.replace(/\/$/, ""), slug].filter(Boolean).join("/")
  return url.startsWith("/") ? url : `/${url}`
}

/** Markdown/MDX → rough plain text for search. */
function toPlainText(body: string) {
  return body
    .replace(/^(import|export) .*$/gm, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

type Scanned = ContentEntry & { order: number; section: string; body: string }

export function scanContent(
  config: GrmlinConfig,
  root: string,
  { includeDrafts = false } = {}
) {
  const errors: string[] = []
  const scanned: Scanned[] = []
  const sectionMeta = new Map<
    string,
    { title?: string; icon?: string; order?: number }
  >()

  for (const name of Object.keys(config.content) as CollectionName[]) {
    const collection = config.content[name]
    const dir = join(root, collection.dir)
    const schema = collectionSchema(collection)

    for (const full of walk(dir)) {
      const rel = relative(dir, full).split(sep)
      if (rel.at(-1) === "_meta.yml" && name === "docs" && rel.length === 2) {
        sectionMeta.set(
          clean(rel[0]),
          parseYaml(readFileSync(full, "utf8")) ?? {}
        )
        continue
      }
      if (!full.endsWith(".mdx")) continue

      const { data, body } = readMdx(full)
      const file = relative(root, full).split(sep).join("/")
      const parsed = schema.safeParse(data)
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push(
            `${file}: "${issue.path.join(".") || "frontmatter"}" ${issue.message}`
          )
        }
        continue
      }
      const frontmatter = parsed.data as ContentEntry["frontmatter"]
      if (frontmatter.draft && !includeDrafts) continue

      const segments = rel.map((s) => clean(s.replace(/\.mdx$/, "")))
      if (segments.at(-1) === "index") segments.pop()
      const slug = segments.join("/")
      const prefix = Number(rel.at(-1)?.match(/^(\d+)\./)?.[1] ?? Number.NaN)

      scanned.push({
        collection: name,
        slug,
        url: joinUrl(collection.route, slug),
        file,
        frontmatter,
        order:
          typeof frontmatter.order === "number"
            ? frontmatter.order
            : Number.isNaN(prefix)
              ? 999
              : prefix,
        section: segments.length > 1 ? segments[0] : "",
        body,
      })
    }
  }

  if (errors.length) {
    throw new Error(
      `[grmlin] Invalid content frontmatter:\n  - ${errors.join("\n  - ")}`
    )
  }

  // Blog and changelog: newest first. Docs: by order, then title.
  const dated = (e: Scanned) =>
    e.collection === "blog" || e.collection === "changelog"
  scanned.sort((a, b) =>
    dated(a) && dated(b)
      ? String(b.frontmatter.date).localeCompare(String(a.frontmatter.date))
      : a.order - b.order ||
        a.frontmatter.title.localeCompare(b.frontmatter.title)
  )

  const docs = scanned.filter((e) => e.collection === "docs")
  const sections = [...new Set(docs.map((d) => d.section))].sort((a, b) => {
    if (a === "") return -1
    if (b === "") return 1
    return (
      (sectionMeta.get(a)?.order ?? 999) - (sectionMeta.get(b)?.order ?? 999) ||
      a.localeCompare(b)
    )
  })
  const docsNav: DocsNavSection[] = sections.map((section) => ({
    title: section
      ? (sectionMeta.get(section)?.title ?? titleCase(section))
      : "",
    icon: sectionMeta.get(section)?.icon,
    items: docs
      .filter((d) => d.section === section)
      .map((d) => ({
        title: d.frontmatter.title,
        url: d.url,
        ...(typeof d.frontmatter.icon === "string"
          ? { icon: d.frontmatter.icon }
          : {}),
      })),
  }))

  const index: ContentIndex = {
    entries: scanned.map(({ collection, slug, url, file, frontmatter }) => ({
      collection,
      slug,
      url,
      file,
      frontmatter,
    })),
    docsNav,
  }
  const search: SearchDocument[] = scanned.map((e) => ({
    id: e.url,
    url: e.url,
    title: e.frontmatter.title,
    collection: e.collection,
    section: e.section
      ? (sectionMeta.get(e.section)?.title ?? titleCase(e.section))
      : undefined,
    text: [e.frontmatter.description, toPlainText(e.body)]
      .filter(Boolean)
      .join(" "),
  }))
  return { index, search }
}

/** URLs to prerender for the enabled content modules. */
export function contentPaths(config: GrmlinConfig, root: string): string[] {
  const { index } = scanContent(config, root)
  const on = {
    // The blog and docs modules: on unless grmlin.config.ts says false.
    blog: config.modules.blog !== false,
    docs: config.modules.docs !== false,
    legal: config.modules.website,
    changelog: (config.modules as Record<string, unknown>).changelog !== false,
  }
  const paths = index.entries.filter((e) => on[e.collection]).map((e) => e.url)
  // List pages, and the RSS feeds (app/routes/seo/seo-rss-feed.ts).
  if (on.blog) paths.push(config.content.blog.route, "/blog/rss.xml")
  if (on.changelog)
    paths.push(config.content.changelog.route, "/changelog/rss.xml")
  if (on.docs && !paths.includes(config.content.docs.route))
    paths.push(config.content.docs.route)
  return [...new Set(paths)]
}
