// ============================================================
// MDX pipeline for content/ (used by vite.config.ts)
// ============================================================
// Every .mdx file gets, at build time:
//   - `export const frontmatter = {…}`  from its YAML frontmatter
//   - `export const toc = [{ depth, id, text }]`  from its h2/h3 headings
//   - ids on headings (for links and the "On this page" list)
//   - syntax-highlighted code (Shiki, light + dark), no highlighter in the browser
//   - components (Callout, Tabs, …) available without imports, via @mdx-js/react
// ============================================================

import rehypeShiki from "@shikijs/rehype"
import { valueToEstree } from "estree-util-value-to-estree"
import type { Element, Root as HastRoot } from "hast"
import { toString } from "hast-util-to-string"
import rehypeSlug from "rehype-slug"
import remarkFrontmatter from "remark-frontmatter"
import remarkGfm from "remark-gfm"
import remarkMdxFrontmatter from "remark-mdx-frontmatter"
import { visit } from "unist-util-visit"

export type TocEntry = { depth: 2 | 3; id: string; text: string }

/** Collects h2/h3 (after rehype-slug gave them ids) and exports them as `toc`. */
function rehypeExportToc() {
  return (tree: HastRoot) => {
    const toc: TocEntry[] = []
    visit(tree, "element", (node: Element) => {
      if (
        (node.tagName === "h2" || node.tagName === "h3") &&
        node.properties?.id
      ) {
        toc.push({
          depth: node.tagName === "h2" ? 2 : 3,
          id: String(node.properties.id),
          text: toString(node),
        })
      }
    })
    const declaration = {
      type: "ExportNamedDeclaration",
      specifiers: [],
      declaration: {
        type: "VariableDeclaration",
        kind: "const",
        declarations: [
          {
            type: "VariableDeclarator",
            id: { type: "Identifier", name: "toc" },
            init: valueToEstree(toc),
          },
        ],
      },
    }
    tree.children.unshift({
      // An ESM node in the MDX tree becomes a real `export` in the compiled module.
      type: "mdxjsEsm",
      value: "",
      data: {
        estree: { type: "Program", sourceType: "module", body: [declaration] },
      },
    } as never)
  }
}

export function mdxOptions() {
  return {
    providerImportSource: "@mdx-js/react",
    remarkPlugins: [
      remarkGfm,
      remarkFrontmatter,
      [remarkMdxFrontmatter, { name: "frontmatter" }],
    ],
    rehypePlugins: [
      rehypeSlug,
      rehypeExportToc,
      [
        rehypeShiki,
        {
          themes: { light: "github-light", dark: "github-dark" },
          defaultColor: false,
          transformers: [
            {
              // ```ts title="app/routes.ts"  →  <pre data-title="app/routes.ts">
              pre(
                this: { options: { meta?: { __raw?: string } } },
                node: Element
              ) {
                const title =
                  this.options.meta?.__raw?.match(/title="([^"]+)"/)?.[1]
                if (title) node.properties["data-title"] = title
              },
            },
          ],
        },
      ],
    ],
  } as const
}
