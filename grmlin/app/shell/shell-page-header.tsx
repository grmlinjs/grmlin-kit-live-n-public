import type { ReactNode } from "react"

import { useShellTitle } from "~/shell/shell-title-header"

/** Width and gutter of every app page: 12px around, up to 1600px wide. */
export const PAGE_FRAME = "mx-auto w-full max-w-[1600px] px-3"

/** The header card at the top of an app page: title, description, actions. */
export function PageHeader({
  title,
  crumb,
  description,
  actions,
}: {
  title: ReactNode
  /** The top bar's name for this page, when the title isn't one ("Welcome, Ada" → "Overview"). */
  crumb?: string
  description?: ReactNode
  actions?: ReactNode
}) {
  useShellTitle(crumb ?? title)
  return (
    <div className={`${PAGE_FRAME} pt-3`}>
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-card px-6 py-4 shadow-sm">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="text-lg font-medium text-foreground">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
    </div>
  )
}

/** The page's cards, stacked with the same 12px gap. */
export function PageBody({ children }: { children: ReactNode }) {
  return (
    <div className={`${PAGE_FRAME} flex flex-col gap-3 py-3`}>{children}</div>
  )
}

/**
 * A detail page: the main column, and a side column for facts and settings
 * (440px from xl up; stacked under the main column below that).
 */
export function DetailColumns({
  main,
  side,
}: {
  main: ReactNode
  side: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 xl:grid xl:grid-cols-[minmax(0,1fr)_440px] xl:items-start">
      <div className="flex min-w-0 flex-col gap-3">{main}</div>
      <div className="flex flex-col gap-3">{side}</div>
    </div>
  )
}
