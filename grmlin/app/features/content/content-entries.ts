// ============================================================
// Content API for routes and components
// ============================================================
//   listEntries("blog")              → index entries (frontmatter, url), sorted
//   getEntry("docs", "guides/auth")  → one entry or undefined
//   loadMdx(entry.file)              → the page module (lazy, cached)
//   docsNav / docsNeighbours(url)    → sidebar + prev/next
// The index comes from `virtual:grmlin/content` (built from content/ by the
// Grmlin Vite plugin), so listing pages never bundles every MDX file.
// ============================================================

import type { ComponentType } from "react"
import { docsNav, entries } from "virtual:grmlin/content"

import type {
  CollectionName,
  ContentEntry,
  DocsNavItem,
} from "~grmcore/content"
import type { TocEntry } from "~grmcore/mdx"

export type { CollectionName, ContentEntry, TocEntry }
export { docsNav }

export type MdxModule = {
  default: ComponentType<{ components?: Record<string, unknown> }>
  toc: TocEntry[]
  frontmatter: Record<string, unknown>
}

// One lazy chunk per file. Keys look like "/content/blog/hello.mdx".
const modules = import.meta.glob<MdxModule>("/content/**/*.mdx")

export function listEntries(collection: CollectionName): ContentEntry[] {
  return entries.filter((e) => e.collection === collection)
}

export function getEntry(
  collection: CollectionName,
  slug: string
): ContentEntry | undefined {
  return entries.find((e) => e.collection === collection && e.slug === slug)
}

const cache = new Map<string, Promise<MdxModule>>()

/** Stable promise per file, safe to pass to React's `use()`. */
export function loadMdx(file: string): Promise<MdxModule> {
  let promise = cache.get(file)
  if (!promise) {
    const load = modules[`/${file}`]
    if (!load) throw new Error(`[content] No MDX module for ${file}`)
    promise = load()
    cache.set(file, promise)
  }
  return promise
}

const flatDocs: DocsNavItem[] = docsNav.flatMap((s) => s.items)

export function docsNeighbours(url: string) {
  const i = flatDocs.findIndex((d) => d.url === url)
  return {
    prev: i > 0 ? flatDocs[i - 1] : undefined,
    next: i >= 0 && i < flatDocs.length - 1 ? flatDocs[i + 1] : undefined,
  }
}

export function docsSectionOf(url: string) {
  return docsNav.find((s) => s.items.some((i) => i.url === url))
}
