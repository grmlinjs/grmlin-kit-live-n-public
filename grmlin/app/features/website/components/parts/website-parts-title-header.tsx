// The top of an inner website page: a label, the page title in big capitals
// and a line of text. Pages pass their own words.
import type { ReactNode } from "react"

import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { cn } from "~ui/lib/utils"

export function PageTitle({
  kicker,
  title,
  children,
  className,
}: {
  kicker?: string
  title: string
  /** The line under the title, and any buttons. */
  children?: ReactNode
  className?: string
}) {
  return (
    <Band glow innerClassName={cn("py-20 lg:py-28", className)}>
      {kicker && (
        <p className="web-label mb-6 text-(--web-primary-text)">{kicker}</p>
      )}
      <h1 className="web-title-xl max-w-5xl break-words">{title}</h1>
      {children && (
        <div className="mt-8 max-w-2xl text-lg text-(--web-text) md:text-xl">
          {children}
        </div>
      )}
    </Band>
  )
}
