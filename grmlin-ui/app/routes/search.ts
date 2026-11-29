// The search index, built once at build time into a static file (no server).
// The search dialog downloads it and searches in the browser.
import { createFromSource } from "fumadocs-core/search/server"
import type { StructuredData } from "fumadocs-core/mdx-plugins"

import { source } from "@/lib/source"

/** Live examples and install commands: their tags mean nothing in results. */
const NOT_INDEXED = /\b(ComponentPreview|CodeBlockCommand|RadixUIIndependentInfo)\b/i

const server = createFromSource(source, {
  language: "english",
  async buildIndex(page) {
    const { structuredData } = (await (
      page.data as unknown as { load: () => Promise<{ structuredData: StructuredData }> }
    ).load()) as { structuredData: StructuredData }
    return {
      id: page.url,
      url: page.url,
      title: page.data.title ?? page.url,
      description: page.data.description,
      structuredData: {
        ...structuredData,
        contents: structuredData.contents.filter((c) => !NOT_INDEXED.test(c.content)),
      },
    }
  },
})

export async function loader() {
  return server.staticGET()
}
