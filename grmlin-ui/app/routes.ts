import { index, route, type RouteConfig } from "@react-router/dev/routes"

export default [
  index("routes/home.tsx"),
  route("docs/*", "routes/docs.tsx"),
  route("reel-demo", "routes/reel-demo.tsx"),
  route("api/search", "routes/search.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("llms.txt", "routes/llms.txt.ts"),
  route("llms-full.txt", "routes/llms-full.txt.ts"),
  route("llms.mdx/*", "routes/llms.mdx.ts"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig
