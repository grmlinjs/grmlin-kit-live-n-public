// The docs pages: MDX files in content/docs, read by Fumadocs.
import { llms, loader } from "fumadocs-core/source"
import { pageSchema } from "fumadocs-core/source/schema"
import { defineDocs } from "fumadocs-mdx/macro"
import { z } from "zod"

export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    async: true,
    // Each component page can link to its Base UI docs and API reference.
    schema: pageSchema.extend({
      links: z
        .object({ docs: z.string().optional(), api: z.string().optional() })
        .optional(),
    }),
    postprocess: { includeProcessedMarkdown: true },
  },
})

export const source = loader({
  source: docs.toFumadocsSource(),
  baseUrl: "/docs",
})

/** llms.txt, llms-full.txt and a .md copy of every page (for AI assistants). */
export const docsLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${await page.data.getText("processed")}`,
  renderUrl: (item) => (/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url),
})
