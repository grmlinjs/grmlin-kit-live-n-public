import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { Link } from "react-router"

import { docsNeighbours } from "~/features/content/content-entries"

export function DocsPager({ url }: { url: string }) {
  const { prev, next } = docsNeighbours(url)
  if (!prev && !next) return null
  return (
    <div className="mt-16 grid gap-4 border-t pt-8 sm:grid-cols-2">
      {prev ? (
        <Link
          to={prev.url}
          className="group rounded-xl border p-4 transition-colors hover:bg-muted/50"
        >
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowLeftIcon className="size-3.5 transition-transform group-hover:-translate-x-0.5" />{" "}
            Previous
          </span>
          <span className="mt-1 block font-medium">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link
          to={next.url}
          className="group rounded-xl border p-4 text-right transition-colors hover:bg-muted/50"
        >
          <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
            Next{" "}
            <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="mt-1 block font-medium">{next.title}</span>
        </Link>
      )}
    </div>
  )
}
