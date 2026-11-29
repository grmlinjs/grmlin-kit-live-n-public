import { ArrowRightIcon } from "lucide-react"

import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { Card, CardContent } from "~ui/primitives/card"
import { formatDate } from "./blog-post-layout"
import type { BlogMeta } from "../blog-types"

/** Grid of post cards for /blog. */
export function Blogs({ blogs }: { blogs: BlogMeta[] }) {
  return (
    <div className="mt-12 grid gap-6 md:grid-cols-2 lg:mt-20">
      {blogs.map((blog) => (
        <Link key={blog.slug} href={`/blog/${blog.slug}`} className="group">
          <Card className="h-full overflow-hidden rounded-3xl p-0 transition-shadow group-hover:shadow-lg">
            {blog.image && (
              <img
                src={blog.image}
                alt=""
                loading="lazy"
                className="aspect-[16/9] w-full object-cover"
              />
            )}
            <CardContent className="flex flex-col gap-3 p-6">
              <time
                dateTime={blog.date}
                className="text-sm text-muted-foreground"
              >
                {formatDate(blog.date)}
              </time>
              <h2 className="text-xl tracking-tight">{blog.title}</h2>
              <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                {blog.description}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium">
                Read more
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
