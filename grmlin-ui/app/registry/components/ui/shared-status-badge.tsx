// A status with a coloured dot: "● Active", "● Past due", "● Draft".
//   <StatusBadge tone="green">Active</StatusBadge>
// Tones are meaning, not decoration: green good, orange needs attention,
// red broken, blue in progress, grey neutral or off.
import * as React from "react"
import { cn } from "@/lib/utils"

const DOT = {
  green: "bg-success",
  orange: "bg-warning",
  red: "bg-destructive",
  blue: "bg-info",
  grey: "bg-muted-foreground/60",
} as const

export type StatusTone = keyof typeof DOT

function StatusBadge({
  tone = "grey",
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { tone?: StatusTone }) {
  return (
    <span
      data-slot="status-badge"
      data-tone={tone}
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-md bg-card px-2 text-xs font-medium whitespace-nowrap text-foreground shadow-2xs",
        className
      )}
      {...props}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", DOT[tone])} />
      {children}
    </span>
  )
}

export { StatusBadge }
