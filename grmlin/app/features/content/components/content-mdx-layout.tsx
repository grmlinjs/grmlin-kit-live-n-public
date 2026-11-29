import { MDXProvider } from "@mdx-js/react"
import { use } from "react"

import { mdxComponents } from "~/features/content/components/content-mdx-parts"
import { loadMdx, type MdxModule } from "~/features/content/content-entries"

/**
 * Renders an MDX file. Suspends while its chunk loads; wrap in <Suspense>.
 * `children` lets a layout place the page next to its TOC:
 *   <MdxContent file={f}>{(page, mod) => <>{page}<Toc items={mod.toc} /></>}</MdxContent>
 */
export function MdxContent({
  file,
  children,
}: {
  file: string
  children?: (page: React.ReactNode, mod: MdxModule) => React.ReactNode
}) {
  const mod = use(loadMdx(file))
  const page = (
    <MDXProvider components={mdxComponents}>
      <mod.default />
    </MDXProvider>
  )
  return children ? children(page, mod) : page
}
