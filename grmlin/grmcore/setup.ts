// ============================================================
// bun run grm:setup: from a fresh clone to a running app
// ============================================================
// Safe to run again at any time: every step checks first and only does what's
// missing. Steps: tools → .env.local (APP_URL, auth secret) → database
// (Neon) → migrations → dev users → next steps.
// Flags: --yes (never ask; skip what needs an answer)
// ============================================================

import { spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { createInterface } from "node:readline/promises"

import { readEnvFile, writeEnvVar } from "./studio/env-file.ts"

const root = join(import.meta.dirname, "..")
const envFile = join(root, ".env.local")
const interactive = process.stdin.isTTY && !process.argv.includes("--yes")

const ok = (msg: string) => console.log(`  \x1b[32m✓\x1b[0m ${msg}`)
const todo = (msg: string) => console.log(`  \x1b[33m•\x1b[0m ${msg}`)
const fail = (msg: string) => console.log(`  \x1b[31m✗\x1b[0m ${msg}`)
const step = (title: string) => console.log(`\n\x1b[1m${title}\x1b[0m`)

const run = (cmd: string, args: string[]) =>
  spawnSync(cmd, args, { cwd: root, stdio: "inherit" }).status === 0
const has = (cmd: string) =>
  spawnSync(cmd, ["--version"], { stdio: "ignore" }).status === 0

async function ask(question: string): Promise<string> {
  if (!interactive) return ""
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    return (await rl.question(`    ${question} `)).trim()
  } finally {
    rl.close()
  }
}

const env = () => readEnvFile(envFile)
let problems = 0

console.log("\n\x1b[1mGrmlin setup\x1b[0m")

// ── 1. Tools ────────────────────────────────────────────────
step("1. Tools")
const node = spawnSync("node", ["--version"], { encoding: "utf8" }).stdout
const nodeMajor = Number(node?.match(/^v(\d+)/)?.[1] ?? 0)
if (nodeMajor >= 24) ok(`Node ${node.trim()}`)
else {
  fail(`Node 24+ is needed (found ${node?.trim() || "none"})`)
  problems++
}
if (existsSync(join(root, "node_modules"))) ok("Dependencies installed")
else if (run("bun", ["install"])) ok("Dependencies installed")
else {
  fail("bun install failed")
  process.exit(1)
}

// ── 2. .env.local ───────────────────────────────────────────
step("2. Local settings (.env.local, git-ignored)")
if (!env().APP_URL) writeEnvVar(envFile, "APP_URL", "http://localhost:5173")
ok(`APP_URL=${env().APP_URL}`)
if ((env().BETTER_AUTH_SECRET ?? "").length < 32) {
  writeEnvVar(
    envFile,
    "BETTER_AUTH_SECRET",
    randomBytes(32).toString("base64url")
  )
  ok("BETTER_AUTH_SECRET generated")
} else ok("BETTER_AUTH_SECRET set")

// ── 3. Database ─────────────────────────────────────────────
step("3. Database (Lakebase Postgres on Neon)")
if (!env().DATABASE_URL && existsSync(join(root, ".neon")) && has("neon")) {
  // Linked to a Neon project already: pull this developer's branch URL.
  const branch =
    readFileSync(join(root, ".neon"), "utf8").match(
      /"?branch"?\s*[:=]\s*"?([\w-]+)/
    )?.[1] ?? "dev"
  todo(`Linked to Neon. Running: neon checkout ${branch}`)
  run("neon", ["checkout", branch])
}
if (!env().DATABASE_URL) {
  todo("No DATABASE_URL yet. Either:")
  console.log(
    "      a) Neon CLI: `neon init` (once), then `neon checkout dev --create`"
  )
  console.log(
    "      b) paste a connection string (Neon console → Connect → pooled)"
  )
  const url = await ask("DATABASE_URL (Enter to skip):")
  if (/^postgres(ql)?:\/\//.test(url)) {
    writeEnvVar(envFile, "DATABASE_URL", url)
    ok("DATABASE_URL saved")
  } else if (url) fail("That doesn't look like a postgres:// URL")
}

let dbReady = false
if (env().DATABASE_URL) {
  const pg = await import("pg")
  const client = new pg.default.Client({
    connectionString: env().DATABASE_URL!.replace(
      /sslmode=(require|prefer|verify-ca)\b/,
      "sslmode=verify-full"
    ),
    connectionTimeoutMillis: 15_000,
  })
  try {
    await client.connect()
    await client.query("select 1")
    ok("Connected")
    dbReady = true
  } catch (error) {
    fail(`Can't connect: ${(error as Error).message}`)
    problems++
  } finally {
    await client.end().catch(() => {})
  }
} else {
  fail(
    "Skipped: no database yet (run `bun run grm:setup` again after adding it)"
  )
  problems++
}

// ── 4. Migrations ───────────────────────────────────────────
step("4. Migrations")
if (!dbReady) todo("Skipped (no database)")
else if (
  run("bunx", ["drizzle-kit", "migrate", "--config", "neon/drizzle.config.ts"])
)
  ok("Schema up to date")
else {
  fail("Migration failed (see above)")
  problems++
  dbReady = false
}

// ── 5. Demo data ───────────────────────────────────────────
step("5. Demo data (Grmlin Inc, makers of Whatever)")
if (!dbReady) todo("Skipped (no database)")
else {
  // Bun resolves the tsconfig path aliases the app code uses.
  for (const [k, v] of Object.entries(env())) process.env[k] ??= v
  const { seedDemo } = await import("./server/dev/demo-data.server.ts")
  const { DEV_PASSWORD } = await import("./server/dev/seed.server.ts")
  const summary = await seedDemo()
  ok(
    `Grmlin Inc + ${summary.workspaces - 1} other spaces, ${summary.people} people`
  )
  ok("owner@example.com   → /space (Ada, owner of Grmlin Inc)")
  ok("admin@example.com   → /studio")
  ok("client@example.com  → /portal/grmlin")
  todo(`Password for all of them: ${DEV_PASSWORD} (dev only)`)
}

// ── Next ────────────────────────────────────────────────────
console.log(
  problems
    ? `\n\x1b[33m${problems} thing(s) left above.\x1b[0m Fix them and run \`bun run grm:setup\` again.\n`
    : "\n\x1b[32mReady.\x1b[0m `bun run dev`, then open http://localhost:5173 (Studio: /studio)\n"
)
// The seed's database pool would keep the process alive.
process.exit(problems ? 1 : 0)
