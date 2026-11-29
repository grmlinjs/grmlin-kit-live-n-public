// One changelog entry as the pages show it (frontmatter in content/changelog).
import type { ContentEntry } from "~/features/content/content-entries"

export type ChangelogMeta = {
  slug: string
  url: string
  file: string
  title: string
  description: string
  date: string
  tags: string[]
}

/** The newest entries shown in full on /changelog; older ones are a list of links. */
export const SHOWN_IN_FULL = 10

export const toMeta = (e: ContentEntry): ChangelogMeta => ({
  slug: e.slug,
  url: e.url,
  file: e.file,
  title: e.frontmatter.title,
  description: String(e.frontmatter.description ?? ""),
  date: String(e.frontmatter.date),
  tags: (e.frontmatter.tags as string[] | undefined) ?? [],
})

/** "2026-11-27" → "November 27, 2026", the same everywhere (built once, at build time). */
export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}
