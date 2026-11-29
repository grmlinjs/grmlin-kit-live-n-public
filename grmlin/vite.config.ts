import { fileURLToPath } from "node:url"

import mdx from "@mdx-js/rollup"
import { reactRouter } from "@react-router/dev/vite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig, type PluginOption, type UserConfig } from "vite"

import { grmlinWorkerConfig, readWranglerConfig } from "./grmcore/cloudflare.ts"
import { loadGrmlinConfig } from "./grmcore/load-config.ts"
import { subdomainModule } from "./grmcore/modules/generate.ts"
import { mdxOptions } from "./grmcore/mdx.ts"
import { grmlin } from "./grmcore/vite-plugin.ts"

const root = fileURLToPath(new URL(".", import.meta.url))

// mode "ssr" + target "cloudflare": the Worker is built by Cloudflare's plugin.
// Only for `build` / `preview`: `bun run dev` always runs on Node, so Studio
// and the dev tools work the same for every target.
async function cloudflareTarget(): Promise<PluginOption[]> {
  const config = await loadGrmlinConfig(root)
  if (config.mode !== "ssr" || config.target !== "cloudflare") return []
  const { cloudflare } = await import("@cloudflare/vite-plugin")
  const user = readWranglerConfig(root)
  return [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      config: grmlinWorkerConfig(config, user, {
        main: "./deploy/cloudflare/ssr.ts",
        subdomains: Boolean(subdomainModule(root, config)),
      }),
    }),
  ]
}

// Note: this file must not import grmlin.config.ts statically. The Grmlin
// plugin loads it at runtime, so changing it (e.g. from Grmlin Studio)
// reloads the page instead of restarting the dev server.
export default defineConfig(
  async ({ command, isPreview }): Promise<UserConfig> => ({
    // .env files are handled by the Grmlin plugin (live, no restarts).
    envDir: false,
    resolve: {
      tsconfigPaths: true,
      // tsconfig paths only apply to TS/JS importers; MDX files need an explicit alias
      alias: {
        "~": fileURLToPath(new URL("./app", import.meta.url)),
        "~ui": fileURLToPath(new URL("./packages/ui", import.meta.url)),
      },
    },
    plugins: [
      { enforce: "pre", ...mdx(mdxOptions() as never) },
      tailwindcss(),
      grmlin(),
      ...(command === "build" || isPreview ? await cloudflareTarget() : []),
      reactRouter(),
    ],
  })
)
