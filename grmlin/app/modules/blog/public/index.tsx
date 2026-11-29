import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { listEntries } from "~/features/content/content-entries"
import { Blogs } from "../components/blog-posts-list"
import type { BlogMeta } from "../blog-types"
import { seo } from "~/lib/seo"

export const meta = () =>
  seo({
    title: "Blog",
    description: "Notes on building and shipping.",
    path: "/blog",
  })

const posts: BlogMeta[] = listEntries("blog").map((e) => ({
  slug: e.slug,
  title: e.frontmatter.title,
  description: String(e.frontmatter.description ?? ""),
  date: String(e.frontmatter.date),
  image: String(e.frontmatter.image ?? ""),
  tags: e.frontmatter.tags as string[] | undefined,
}))

export default function BlogPage() {
  return (
    <Band>
      <section className="container max-w-5xl">
        <div className="space-y-4 text-center">
          <h1 className="text-[clamp(2.25rem,6vw,4.5rem)] uppercase">
            Blog
          </h1>
          <p className="mx-auto max-w-xl leading-snug text-balance text-muted-foreground">
            Notes on building, launching and running a product on your own.
          </p>
        </div>
        <Blogs blogs={posts} />
      </section>
    </Band>
  )
}
