// One entry on the timeline: the date on the left, then the title, its tags
// and the whole MDX body (or, for a page of its own, the same with a back link).
import { Suspense } from "react"

import { MdxContent } from "~/features/content/components/content-mdx-layout"
import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { Badge } from "~ui/primitives/badge"

import { formatDate, type ChangelogMeta } from "../changelog-entry-model"

export function ChangelogEntryItem({
  entry,
  linkTitle = true,
  as: Heading = "h2",
}: {
  entry: ChangelogMeta
  /** On /changelog the title links to the entry's own page. */
  linkTitle?: boolean
  as?: "h1" | "h2"
}) {
  return (
    <article className="grid gap-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-10">
      <time
        dateTime={entry.date}
        className="text-sm text-muted-foreground md:pt-1.5"
      >
        {formatDate(entry.date)}
      </time>
      <div className="flex min-w-0 flex-col gap-4">
        <Heading className="text-2xl tracking-tight break-words md:text-3xl">
          {linkTitle ? (
            <Link href={entry.url} className="hover:underline">
              {entry.title}
            </Link>
          ) : (
            entry.title
          )}
        </Heading>
        {entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {entry.tags.map((t) => (
              <Badge key={t} variant="secondary">
                {t}
              </Badge>
            ))}
          </div>
        )}
        <div className="prose max-w-none prose-neutral dark:prose-invert prose-headings:tracking-tight prose-a:underline-offset-4">
          <Suspense fallback={<p>{entry.description}</p>}>
            <MdxContent file={entry.file} />
          </Suspense>
        </div>
      </div>
    </article>
  )
}
