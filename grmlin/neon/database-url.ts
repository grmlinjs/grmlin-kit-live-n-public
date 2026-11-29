// ============================================================
// Which database migrations run against (drizzle-kit and neon/migrate.ts)
// ============================================================
// The real environment wins outright: if DATABASE_URL or DATABASE_URL_UNPOOLED
// is set in the shell/CI/platform, the env files are not read at all. That
// way a production URL can never be paired with a dev DATABASE_URL_UNPOOLED
// left in .env.local. Without either, .env.local then .env (your dev branch).
// Plain Node TypeScript, no path aliases: it runs outside Vite.
// ============================================================

/** The direct (unpooled) URL to migrate, and where it came from. */
export function migrationDatabaseUrl(): { url: string; source: string } {
  const fromEnvironment = Boolean(
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  )
  let source = "the environment"
  if (!fromEnvironment) {
    for (const file of [".env.local", ".env"]) {
      try {
        process.loadEnvFile(file)
        source = source === "the environment" ? file : `${source} + ${file}`
      } catch {
        // file not present
      }
    }
  }
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  if (!url)
    throw new Error(
      "DATABASE_URL is not set. Run `neon checkout <branch>` or see .env.example."
    )
  // Neon URLs say sslmode=require; ask for full verification, as
  // neon/db.server.ts does.
  return {
    url: url.replace(
      /sslmode=(require|prefer|verify-ca)\b/,
      "sslmode=verify-full"
    ),
    source,
  }
}

/** "host/dbname" for logs: enough to see which database, no password. */
export function describeDatabase(url: string) {
  const u = new URL(url)
  return `${u.hostname}${u.pathname}`
}
