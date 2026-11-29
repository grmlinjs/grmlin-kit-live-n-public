// /changelog: the newest entries in full, older ones as a list. Prerendered.
import { RssIcon } from "lucide-react"

import { siteConfig } from "~/config/site"
import { listEntries, loadMdx } from "~/features/content/content-entries"
import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { seo } from "~/lib/seo"

import { ChangelogEntryItem } from "../components/changelog-entry-item"
import { formatDate, SHOWN_IN_FULL, toMeta } from "../changelog-entry-model"

export const meta = () => [
  ...seo({
    title: "Changelog",
    description: `What's new in ${siteConfig.name}, newest first.`,
    path: "/changelog",
  }),
  {
    tagName: "link",
    rel: "alternate",
    type: "application/rss+xml",
    title: `${siteConfig.name} changelog`,
    href: "/changelog/rss.xml",
  },
]

const entries = listEntries("changelog").map(toMeta)
const full = entries.slice(0, SHOWN_IN_FULL)
const older = entries.slice(SHOWN_IN_FULL)

// Load the MDX of the entries shown in full before the page draws.
export async function clientLoader() {
  await Promise.all(full.map((e) => loadMdx(e.file)))
  return null
}

export default function ChangelogPage() {
  return (
    <Band>
      <section className="container max-w-4xl">
        <div className="space-y-4 text-center">
          <h1 className="text-[clamp(2.25rem,6vw,4.5rem)] uppercase">
            Changelog
          </h1>
          <p className="text-base text-muted-foreground">
            What's new in {siteConfig.name}, newest first.{" "}
            <a
              href="/changelog/rss.xml"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 underline underline-offset-4"
            >
              <RssIcon className="size-4 shrink-0" /> RSS
            </a>
          </p>
        </div>
        {entries.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">
            Nothing here yet. Add an MDX file to content/changelog.
          </p>
        ) : (
          <div className="mt-16 flex flex-col gap-16">
            {full.map((e) => (
              <ChangelogEntryItem key={e.slug} entry={e} />
            ))}
          </div>
        )}
        {older.length > 0 && (
          <div className="mt-20 border-t pt-10">
            <h2 className="text-lg font-medium">Earlier</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {older.map((e) => (
                <li key={e.slug} className="flex min-w-0 gap-4">
                  <time
                    dateTime={e.date}
                    className="w-40 shrink-0 text-sm text-muted-foreground"
                  >
                    {formatDate(e.date)}
                  </time>
                  <Link href={e.url} className="truncate hover:underline">
                    {e.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </Band>
  )
}
