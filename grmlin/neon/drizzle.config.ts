import { defineConfig } from "drizzle-kit"

import { describeDatabase, migrationDatabaseUrl } from "./database-url.ts"

// drizzle-kit runs outside Vite. The real environment wins over env files
// (see database-url.ts), so a migration can't land on the wrong database.
const { url, source } = migrationDatabaseUrl()
console.error(`[drizzle] ${describeDatabase(url)} (from ${source})`)

export default defineConfig({
  dialect: "postgresql",
  schema: "./neon/schema/index.ts",
  out: "./neon/migrations",
  // Migrations need a direct (unpooled) connection.
  dbCredentials: { url },
  casing: "snake_case",
  strict: true,
  verbose: true,
})
