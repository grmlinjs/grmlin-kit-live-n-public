// The home page's first band: a dark hero with a brand-colour glow and pixel
// beams (the news tag, the title in huge capitals, one line on what the
// product is on the left, the buttons on the right), then a row of cells
// naming what it's built on.
import { Link } from "~/features/website/components/parts/website-parts-link-shims"

import { ArrowRight } from "lucide-react"

import { BeamsPattern } from "~/features/website/components/parts/website-parts-beams-pattern"
import { startLabel } from "~/features/website/components/frame/website-frame-header-nav"
import { startLink } from "~/config/public"
import { siteConfig } from "~/config/site"
import { Button } from "~ui/primitives/button"

/** Tools Grmlin is built on. Swap in your customers' names once you have them. */
const BUILT_ON = [
  { name: "React Router", href: "https://reactrouter.com" },
  { name: "Better Auth", href: "https://better-auth.com" },
  { name: "Neon", href: "https://neon.com" },
  { name: "Drizzle", href: "https://orm.drizzle.team" },
  { name: "Tailwind", href: "https://tailwindcss.com" },
]

/**
 * `news` is the tag above the title (the home page passes the newest
 * changelog entry); without it there's no tag.
 */
export const Hero = ({ news }: { news?: { title: string; href: string } }) => {
  const start = startLink()
  const docs = siteConfig.projects.docs
  return (
    <>
      <section className="web-container web-dark web-glow relative isolate overflow-hidden border-b border-b-(--web-line)">
        {/* Pixel beams over the glow (home only). */}
        <div className="absolute inset-0 -z-10 text-(--web-dots) opacity-70">
          <BeamsPattern />
        </div>

        <div className="web-pad flex flex-col justify-between gap-12 py-14 lg:min-h-[min(52rem,calc(100svh-var(--web-header)))] lg:gap-16 lg:py-20">
          <div>
            {news && (
              <Link
                href={news.href}
                className="web-enter group mb-10 inline-flex max-w-full min-w-0 items-stretch border border-(--web-line) text-sm"
              >
                <span className="web-label flex shrink-0 items-center bg-primary px-3 text-primary-foreground">
                  New
                </span>
                <span className="flex min-w-0 items-center gap-2 px-3 py-1.5 transition-colors group-hover:bg-white/10">
                  <span className="truncate">{news.title}</span>
                  <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            )}
            <h1 className="web-enter web-title-xl break-words">
              Your whole SaaS, one codebase.
            </h1>
          </div>

          <div className="web-enter web-enter-2 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-md text-lg text-(--web-text)">
              <span className="text-foreground">
                Grmlin is the full-stack starter for one-person SaaS.
              </span>{" "}
              Website, docs and app on your own domain, in one codebase you own.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                render={<Link href={start.href} />}
                nativeButton={false}
              >
                {startLabel(start.kind)} <ArrowRight />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href={docs || "/#features"} />}
                nativeButton={false}
              >
                {docs ? "Read the docs" : "See what's inside"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Built on: one row of cells split by hairlines. */}
      <ul className="web-container grid grid-cols-2 gap-px border-b border-b-(--web-line) bg-(--web-line) sm:grid-cols-3 lg:grid-cols-6">
        <li className="web-label flex min-h-20 items-center bg-background px-5 text-muted-foreground">
          Built on
        </li>
        {BUILT_ON.map((tool) => (
          <li key={tool.name} className="flex bg-background">
            <Link
              href={tool.href}
              className="web-tile-link flex min-h-20 flex-1 items-center justify-center px-4 font-display text-lg font-semibold whitespace-nowrap"
            >
              {tool.name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
