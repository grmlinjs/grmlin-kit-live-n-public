// ============================================================
// Section: the card every app page is built from (Medusa's "container")
// ============================================================
//   <Section title="General" description="…" actions={<Button…/>}>
//     <SectionRow label="Name">Grmlin Inc</SectionRow>
//     <SectionRow label="Address">/space/grmlin</SectionRow>
//   </Section>
//
//   <Section title="Sites" toolbar={<SearchField…/>} flush>
//     <Table>…</Table>          ← flush: the table runs edge to edge
//   </Section>
//
// White card, hairline edge (shadow-sm), a header row, then rows split by
// thin lines. Everything comes from the theme in app/app.css.
// ============================================================
import * as React from "react"
import { cn } from "@/lib/utils"

function Section({
  title,
  description,
  actions,
  toolbar,
  footer,
  flush = false,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Right side of the header row: buttons, a "…" menu, a status badge. */
  actions?: React.ReactNode
  /** A row under the header for search and filters (lists). */
  toolbar?: React.ReactNode
  /** A row at the bottom: pagination, a save button. */
  footer?: React.ReactNode
  /** Children fill the card edge to edge (tables, lists); else padded rows. */
  flush?: boolean
}) {
  const header = title || description || actions
  return (
    <section
      data-slot="section"
      className={cn(
        "flex flex-col divide-y overflow-hidden rounded-lg bg-card text-card-foreground shadow-sm",
        className
      )}
      {...props}
    >
      {header && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            {title && (
              <h2 className="text-base leading-6 font-medium">{title}</h2>
            )}
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </div>
      )}
      {toolbar && (
        <div className="flex flex-wrap items-center gap-2 px-6 py-3">
          {toolbar}
        </div>
      )}
      {flush ? (
        <div className="min-w-0">{children}</div>
      ) : (
        <div className="flex flex-col divide-y">{children}</div>
      )}
      {footer && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
          {footer}
        </div>
      )}
    </section>
  )
}

/** A padded block inside a Section (forms, text, anything not a row). */
function SectionContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="section-content"
      className={cn("flex flex-col gap-4 px-6 py-4", className)}
      {...props}
    />
  )
}

/**
 * One row: a label on the left, its value (or a control) on the right.
 * Two columns from sm up; stacked on phones.
 */
function SectionRow({
  label,
  hint,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  label: React.ReactNode
  /** A line under the label. */
  hint?: React.ReactNode
}) {
  return (
    <div
      data-slot="section-row"
      className={cn(
        "grid items-center gap-x-4 gap-y-1 px-6 py-4 text-sm sm:grid-cols-2",
        className
      )}
      {...props}
    >
      <div className="min-w-0">
        <div className="font-medium">{label}</div>
        {hint && <div className="text-muted-foreground">{hint}</div>}
      </div>
      <div className="flex min-w-0 items-center gap-2 text-muted-foreground sm:justify-end">
        {children}
      </div>
    </div>
  )
}

/** A Section's quiet empty state: one line and maybe an action. */
function SectionEmpty({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  icon?: React.ReactNode
  className?: string
}) {
  return (
    <div
      data-slot="section-empty"
      className={cn(
        "flex flex-col items-center gap-2 px-6 py-10 text-center",
        className
      )}
    >
      {icon && (
        <div className="mb-1 flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground shadow-2xs [&_svg]:size-4">
          {icon}
        </div>
      )}
      <div className="text-sm font-medium">{title}</div>
      {description && (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export { Section, SectionContent, SectionEmpty, SectionRow }
