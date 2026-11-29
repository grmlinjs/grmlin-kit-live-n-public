import type { ReactNode } from "react"
import { PageBody, PageHeader } from "~/shell/shell-page-header"

export function StudioPage({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <PageHeader title={title} description={description} actions={actions} />
      <PageBody>{children}</PageBody>
    </>
  )
}
