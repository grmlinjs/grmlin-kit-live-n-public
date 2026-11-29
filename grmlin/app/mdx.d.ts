// MDX content files: the default export is the rendered page; `meta` holds its
// title/description/etc. (`export const meta = {…}` at the top of the file).
declare module "*.mdx" {
  import type { ComponentType } from "react"

  export const meta: Record<string, string | string[] | undefined> & {
    title: string
    description?: string
  }
  const MDXContent: ComponentType<Record<string, unknown>>
  export default MDXContent
}
