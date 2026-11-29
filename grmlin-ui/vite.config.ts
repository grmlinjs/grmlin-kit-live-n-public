import { reactRouter } from "@react-router/dev/vite"
import tailwindcss from "@tailwindcss/vite"
import { fumadocsMdx } from "fumadocs-mdx/vite"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // MDX pages in content/ import with "@/…" too (tsconfig paths skip .mdx).
    alias: { "@": fileURLToPath(new URL("./app", import.meta.url)) },
  },
  // 3100: Grmlin's app is on 5173, the docs on 4321 (3000 is often taken).
  server: { port: 3100 },
  preview: { port: 3100 },
  plugins: [fumadocsMdx(), tailwindcss(), reactRouter()],
})
