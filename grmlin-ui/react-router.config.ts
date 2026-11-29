import type { Config } from "@react-router/dev/config"
import { createGetUrl, getSlugs } from "fumadocs-core/source"
import { glob } from "node:fs/promises"

const docsUrl = createGetUrl("/docs")

// A static site (no server): every page is prerendered to HTML at build time,
// then React Router takes over in the browser. Host build/client on any CDN.
export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    const paths = [...getStaticPaths(), "/api/search", "/sitemap.xml", "/llms.txt", "/llms-full.txt"]
    for await (const entry of glob("**/*.{md,mdx}", { cwd: "content/docs" })) {
      const url = docsUrl(getSlugs(entry))
      paths.push(url, `/llms.mdx${url}.md`)
    }
    return paths
  },
} satisfies Config
