import type { Config } from "@react-router/dev/config"

import { websiteStaticPaths } from "./app/config/website-paths.ts"
import { contentPaths } from "./grmcore/content.ts"
import grmlin from "./grmlin.config.ts"

export default {
  // "spa": no server; the app is client-rendered and /api runs as functions.
  // "ssr": a server renders non-static routes and hosts /api.
  ssr: grmlin.mode === "ssr",
  // The website, blog, docs, legal pages and SEO files are always static HTML.
  prerender: () => [
    ...(grmlin.modules.website ? websiteStaticPaths : []),
    ...contentPaths(grmlin, process.cwd()),
    "/robots.txt",
    "/sitemap.xml",
  ],
} satisfies Config
