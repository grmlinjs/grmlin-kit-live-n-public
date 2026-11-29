// One band of the website: a full-width block inside the page column
// (.web-container in app/website.css: 1150px with hairline sides), ruled off
// by a hairline. The page is a stack of these.
//
//   <Band>…</Band>          the page colour
//   <Band paper>…</Band>    a lighter tint
//   <Band ink>…</Band>      dark, in light and dark mode
//   <Band accent>…</Band>   the brand colour, ink text
//   <Band glow>…</Band>     dark with a soft brand-colour glow
import type { ReactNode } from "react"

import { cn } from "~ui/lib/utils"

export function Band({
  id,
  paper,
  ink,
  accent,
  glow,
  className,
  innerClassName,
  children,
}: {
  id?: string
  paper?: boolean
  ink?: boolean
  accent?: boolean
  glow?: boolean
  /** On the band (the column). */
  className?: string
  /** On the padded content inside it. */
  innerClassName?: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className={cn(
        "web-container relative border-b border-b-(--web-line)",
        paper && "web-paper",
        (ink || glow) && "web-dark",
        glow && "web-glow",
        accent && "web-accent",
        className
      )}
    >
      <div className={cn("web-pad relative py-20 lg:py-24", innerClassName)}>
        {children}
      </div>
    </section>
  )
}
