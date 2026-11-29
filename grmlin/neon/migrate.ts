// ============================================================
// Apply pending migrations: `npm run grm:db:deploy` (production release step)
// ============================================================
// The same migrations and bookkeeping table as `bun run grm:db:migrate`
// (drizzle-kit), but with drizzle-orm's own migrator, so it needs only the
// production dependencies. The Docker image ships it:
//   docker run --rm --env-file .env.production <image> npm run grm:db:deploy
// Plain Node TypeScript (node strips the types), no path aliases.
// ============================================================

import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import pg from "pg"

import { describeDatabase, migrationDatabaseUrl } from "./database-url.ts"

const { url, source } = migrationDatabaseUrl()
console.log(`[grm:db:deploy] ${describeDatabase(url)} (from ${source})`)

const pool = new pg.Pool({ connectionString: url, max: 1 })
try {
  await migrate(drizzle(pool), {
    migrationsFolder: new URL("./migrations", import.meta.url).pathname,
  })
  console.log("[grm:db:deploy] up to date")
} finally {
  await pool.end()
}
