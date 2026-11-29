// Load the project's grmlin.config.ts at runtime (Node), fresh when the file
// changes. The Vite config deliberately does NOT import grmlin.config.ts:
// a static import would make Vite restart the whole dev server on every
// Studio change (and rapid restarts race React Router's type generation).
import { statSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

import type { GrmlinConfig } from "./config.ts"

let cached: { mtime: number; config: GrmlinConfig } | undefined

export async function loadGrmlinConfig(root: string): Promise<GrmlinConfig> {
  const file = join(root, "grmlin.config.ts")
  const mtime = statSync(file).mtimeMs
  if (cached?.mtime === mtime) return cached.config
  // Node runs the TypeScript config natively; the query busts its module cache.
  const mod = (await import(`${pathToFileURL(file).href}?t=${mtime}`)) as {
    default: GrmlinConfig
  }
  cached = { mtime, config: mod.default }
  return cached.config
}
