// bun run grm:db:seed: fill the dev database with the Grmlin Inc demo
// (grmcore/server/dev/demo-data.server.ts). Safe to run again. Never in production.
// Bun runs it because it resolves the app's path aliases (~/, ~grmcore/server/…).
import { join } from "node:path"

import { readEnvFile } from "./studio/env-file.ts"

const root = join(import.meta.dirname, "..")
for (const [k, v] of Object.entries(readEnvFile(join(root, ".env.local"))))
  process.env[k] ??= v

if (process.env.NODE_ENV === "production") {
  console.error(
    "✗ NODE_ENV is production: the demo seed only runs on dev databases."
  )
  process.exit(1)
}

const { seedDemo } = await import("./server/dev/demo-data.server.ts")
const { DEV_PASSWORD } = await import("./server/dev/seed.server.ts")
const summary = await seedDemo()
console.log(
  `✓ Demo data: Grmlin Inc + ${summary.workspaces - 1} other spaces, ${summary.people} people`
)
console.log(
  `  ${summary.invitations} pending invitations, ${summary.auditRows} audit log rows`
)
for (const [id, s] of Object.entries(summary.modules))
  console.log(`  ${id}: ${typeof s === "object" ? JSON.stringify(s) : "done"}`)
console.log(`
  Sign in (password ${DEV_PASSWORD}), or use the dev buttons:
    owner@example.com    Ada, owner of Grmlin Inc   → /space
    admin@example.com    platform admin             → /studio
    client@example.com   Grmlin Inc's guest         → /portal/grmlin
  Sites: http://whatever.localhost:5173 · ada.localhost · kofi.localhost · grmlin-inc.localhost …
`)
// The database pool would keep the process alive.
process.exit(0)
