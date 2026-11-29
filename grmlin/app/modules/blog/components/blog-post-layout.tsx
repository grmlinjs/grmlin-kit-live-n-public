// Layout for a single blog post (public/$slug.tsx wraps the MDX in it).
import { ArrowLeftIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import type { BlogMeta } from "../blog-types"

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

export function BlogLayout({
  children,
  meta,
}: {
  children?: ReactNode
  meta: Omit<BlogMeta, "slug">
}) {
  return (
    <Band>
      <article className="container max-w-3xl">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          All posts
        </Link>
        <header className="mt-8 space-y-4">
          <time
            dateTime={meta.date}
            className="block text-sm text-muted-foreground"
          >
            {formatDate(meta.date)}
          </time>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] text-balance">
            {meta.title}
          </h1>
          {meta.description && (
            <p className="text-lg leading-snug text-muted-foreground">
              {meta.description}
            </p>
          )}
        </header>
        {meta.image && (
          <img
            src={meta.image}
            alt=""
            className="mt-10 aspect-[16/9] w-full web-card object-cover"
            loading="eager"
          />
        )}
        <div className="prose mt-12 max-w-none prose-neutral dark:prose-invert prose-headings:tracking-tight prose-a:underline-offset-4">
          {children}
        </div>
      </article>
    </Band>
  )
}
