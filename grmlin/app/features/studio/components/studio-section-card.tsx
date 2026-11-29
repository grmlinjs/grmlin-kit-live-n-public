import type { ReactNode } from "react"
import { Section as UiSection } from "~ui/shared/shared-section-card"

/** A Studio card: the shared Section (packages/ui/shared/shared-section-card.tsx). */
export function Section({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <UiSection title={title} description={description} className={className}>
      {children}
    </UiSection>
  )
}
