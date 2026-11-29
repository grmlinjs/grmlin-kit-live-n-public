import type { ReactNode } from "react"
import { SectionRow } from "~ui/shared/shared-section-card"

/** A row in a Studio card: label and hint left, controls right. */
export function Row({
  label,
  hint,
  children,
}: {
  label: ReactNode
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <SectionRow label={label} hint={hint}>
      {children}
    </SectionRow>
  )
}
