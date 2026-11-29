// ============================================================
// The Grmlin CLI: `bun run grm` lists every command, `bun run grm:<thing>` runs one
// ============================================================
// package.json holds the `grm:*` scripts. The ones that wrap a tool (drizzle-kit,
// the seed, setup) point at it directly; the ones written here run through this file:
//   bun grmcore/cli.ts <command> [args]
// Bun runs it because some commands load app code with path aliases (~grmcore/…).
// `--no-env-file` (package.json): Bun would otherwise load .env.local into
// process.env, and the production checks must never see your dev settings.
// ============================================================

import { spawnSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"

import { loadGrmlinConfig } from "./load-config.ts"
import { RESERVED_MODULE_IDS } from "./modules/areas.ts"
import { checkModules } from "./modules/check.ts"
import { syncModules } from "./modules/generate.ts"
import { credentials } from "./studio/registry.ts"
import { readEnvFile, writeEnvVar } from "./studio/env-file.ts"
import { nextSteps, syncBilling } from "./billing-sync.ts"
import { productKeys, PROVIDER_LABEL } from "./billing.ts"

const root = join(import.meta.dirname, "..")
const envFile = join(root, ".env.local")

const bold = (s: string) => `\x1b[1m${s}\x1b[0m`
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`
const ok = (s: string) => console.log(`  \x1b[32m✓\x1b[0m ${s}`)
const warn = (s: string) => console.log(`  \x1b[33m•\x1b[0m ${s}`)
const bad = (s: string) => console.log(`  \x1b[31m✗\x1b[0m ${s}`)

/** Every `grm:*` script, in the order `bun run grm` lists them. */
const HELP: [group: string, rows: [script: string, what: string][]][] = [
  [
    "Start",
    [
      ["grm:setup", "From a fresh clone to a running app (safe to run again)"],
      [
        "grm:doctor",
        "Check settings, database, providers and modules; say what's missing",
      ],
      [
        "grm:admin <email>",
        "Give an email Studio access (ADMIN_EMAILS in .env.local)",
      ],
      [
        "grm:secret",
        "Print a new random secret (BETTER_AUTH_SECRET, CRON_SECRET…)",
      ],
      [
        "grm:billing sync",
        "Create your plans' prices at Polar, Stripe or Paddle; ids to .env.local (--dry-run to look first)",
      ],
    ],
  ],
  [
    "Modules",
    [
      [
        "grm:make <id>",
        "Scaffold app/modules/<id>: manifest, page, endpoint, README",
      ],
      [
        "grm:make <id> --portal",
        "…plus a page for guests in the client portal",
      ],
      ["grm:modules", "Regenerate the module registries"],
      ["grm:check", "Module rules, then types, then unit tests (what CI runs)"],
      [
        "grm:scrap <id>",
        "Remove a module safely: into scrapyard/, switched off, checked",
      ],
      ["grm:restore <id>", "Put a scrapped module back"],
    ],
  ],
  [
    "Deploy (Netlify; only when you run it)",
    [
      [
        "grm:deploy",
        "Check, build here, upload a preview (no Netlify build minutes)",
      ],
      ["grm:deploy --prod", "The same, to the live site"],
      ["grm:deploy:env", "Send .env.production to the Netlify site's settings"],
      ["grm:doctor --production", "Check .env.production before going live"],
    ],
  ],
  [
    "Database",
    [
      ["grm:db:generate", "Write a migration from changes to the schema"],
      ["grm:db:migrate", "Apply pending migrations (dev)"],
      [
        "grm:db:deploy",
        "Apply pending migrations (production release step, Node only)",
      ],
      ["grm:db:seed", "Fill the dev database with the Grmlin Inc demo"],
      ["grm:db:check", "Check the migration files agree with each other"],
      ["grm:db:browse", "Open Drizzle Studio to browse the tables"],
    ],
  ],
]

function help() {
  console.log(`\n${bold("Grmlin")} ${dim("bun run <command>")}\n`)
  const width = Math.max(...HELP.flatMap(([, r]) => r.map(([s]) => s.length)))
  for (const [group, rows] of HELP) {
    console.log(bold(group))
    for (const [script, what] of rows)
      console.log(`  ${script.padEnd(width)}  ${dim(what)}`)
    console.log()
  }
  console.log(
    dim(
      "Everyday: bun run dev · build · test · test:e2e · typecheck · format\n"
    )
  )
}

// ── grm:modules / grm:check ─────────────────────────────────

async function modules() {
  const changed = syncModules(root, await loadGrmlinConfig(root))
  console.log(
    changed.length
      ? `Updated: ${changed.join(", ")}`
      : "Module registries are up to date."
  )
}

async function moduleProblems() {
  return checkModules(root, await loadGrmlinConfig(root))
}

async function check() {
  console.log(bold("\n1. Module rules"))
  const problems = await moduleProblems()
  if (problems.length) {
    for (const p of problems)
      bad(`${p.file}${p.line ? `:${p.line}` : ""}\n      ${p.message}`)
    console.error(
      `\n${problems.length} problem(s). Rules: docs.grmlin.org/modules §6`
    )
    process.exit(1)
  }
  ok("Module boundaries OK")
  // `--modules`: the fast part only (the dev server's own check, pre-commit hooks).
  if (process.argv.includes("--modules")) return
  for (const [title, script] of [
    ["2. Types", "typecheck"],
    ["3. Unit tests", "test"],
  ]) {
    console.log(bold(`\n${title}`))
    const r = spawnSync("bun", ["run", script], { cwd: root, stdio: "inherit" })
    if (r.status !== 0) process.exit(r.status ?? 1)
  }
  console.log(`\n\x1b[32mAll checks passed.\x1b[0m\n`)
}

// ── grm:scrap <id> / grm:restore <id> ───────────────────────
// Removing a feature has three levels: switch it off (modules.<id>: false),
// scrap it (this: the folders move to scrapyard/, nothing is deleted), and
// finally delete scrapyard/<id> by hand. AI assistants use this, never rm.

const configFile = join(root, "grmlin.config.ts")
const scrapyard = join(root, "scrapyard")

/** Set `modules.<id>` in grmlin.config.ts, editing only that one line. */
function setModuleSwitch(id: string, on: boolean) {
  const text = readFileSync(configFile, "utf8")
  const key = /^[a-z][a-z0-9]*$/.test(id) ? id : JSON.stringify(id)
  const line = new RegExp(
    `^(\\s*)${key.replace(/"/g, '"?')}:\\s*(true|false),`,
    "m"
  )
  const next = line.test(text)
    ? text.replace(line, `$1${key}: ${on},`)
    : text.replace(
        /^(\s*)modules:\s*\{\n/m,
        (m, indent: string) => `${m}${indent}  ${key}: ${on},\n`
      )
  if (next === text && !line.test(text))
    throw new Error("Couldn't find `modules: {` in grmlin.config.ts")
  writeFileSync(configFile, next)
  return text
}

/** The folders a module owns: its code, and its content collection if it has one. */
const moduleParts = (id: string) =>
  [
    ["module", join("app/modules", id)],
    ["content", join("content", id)],
  ] as const

const typesPass = () =>
  spawnSync("bun", ["run", "typecheck"], {
    cwd: root,
    stdio: "pipe",
    encoding: "utf8",
  })

async function scrap(id: string | undefined) {
  if (!id) {
    console.error("Usage: bun run grm:scrap <id>   e.g. bun run grm:scrap docs")
    process.exit(1)
  }
  const dest = join(scrapyard, id)
  if (existsSync(dest)) {
    console.error(
      `✗ scrapyard/${id} already exists. Restore it (grm:restore ${id}) or delete it first.`
    )
    process.exit(1)
  }
  if (!existsSync(join(root, "app/modules", id))) {
    console.error(
      `✗ No module "${id}" in app/modules. bun run grm:modules lists them.`
    )
    process.exit(1)
  }
  console.log(bold(`\nScrapping ${id}`))
  mkdirSync(dest, { recursive: true })
  const moved: string[] = []
  for (const [name, from] of moduleParts(id)) {
    if (!existsSync(join(root, from))) continue
    renameSync(join(root, from), join(dest, name))
    moved.push(from)
    ok(`${from}/ → scrapyard/${id}/${name}/`)
  }
  const before = setModuleSwitch(id, false)
  ok(`grmlin.config.ts → modules.${id}: false`)

  const undo = async (why: string): Promise<never> => {
    for (const [name, from] of moduleParts(id))
      if (existsSync(join(dest, name)))
        renameSync(join(dest, name), join(root, from))
    writeFileSync(configFile, before)
    spawnSync("rm", ["-r", dest])
    try {
      syncModules(root, await loadGrmlinConfig(root))
    } catch {}
    console.error(
      `\n✗ ${why}\n  Nothing changed: ${id} is back where it was.\n`
    )
    process.exit(1)
  }
  try {
    syncModules(root, await loadGrmlinConfig(root))
  } catch (e) {
    await undo(`The module registries didn't rebuild: ${(e as Error).message}`)
  }
  const types = typesPass()
  if (types.status !== 0) {
    const where = `${types.stdout}${types.stderr}`
      .split("\n")
      .filter((l) => l.includes("error TS"))
      .slice(0, 8)
    await undo(
      `Other code still uses ${id}:\n    ${where.join("\n    ")}\n  Remove those uses first, or switch it off instead (modules.${id}: false).`
    )
  }
  ok("Types still pass")
  writeFileSync(
    join(dest, "scrapped.json"),
    `${JSON.stringify({ id, moved, at: new Date().toISOString() }, null, 2)}\n`
  )
  console.log(
    `\n${id} is out of the app. Its database tables are untouched.\nBack: bun run grm:restore ${id}   Gone for good: delete scrapyard/${id}/\n`
  )
}

async function restore(id: string | undefined) {
  if (!id) {
    console.error("Usage: bun run grm:restore <id>")
    process.exit(1)
  }
  const from = join(scrapyard, id)
  if (!existsSync(from)) {
    console.error(`✗ Nothing called "${id}" in scrapyard/.`)
    process.exit(1)
  }
  console.log(bold(`\nRestoring ${id}`))
  for (const [name, to] of moduleParts(id)) {
    if (!existsSync(join(from, name))) continue
    if (existsSync(join(root, to))) {
      console.error(`✗ ${to}/ exists already. Move it aside first.`)
      process.exit(1)
    }
    renameSync(join(from, name), join(root, to))
    ok(`scrapyard/${id}/${name}/ → ${to}/`)
  }
  setModuleSwitch(id, true)
  ok(`grmlin.config.ts → modules.${id}: true`)
  spawnSync("rm", ["-r", from])
  syncModules(root, await loadGrmlinConfig(root))
  ok("Module registries updated")
  console.log(`\n${id} is back. Restart the dev server if it's running.\n`)
}

// ── grm:make <id> ───────────────────────────────────────────

const title = (id: string) =>
  id
    .split("-")
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(" ")

async function make(id: string | undefined) {
  if (!id) {
    console.error(
      "Usage: bun run grm:make <id> [--portal]   e.g. bun run grm:make invoices"
    )
    process.exit(1)
  }
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) {
    console.error(
      `✗ "${id}": use lowercase letters, numbers and dashes (e.g. "invoices").`
    )
    process.exit(1)
  }
  if ((RESERVED_MODULE_IDS as readonly string[]).includes(id)) {
    console.error(`✗ "${id}" is reserved for core URLs. Pick another id.`)
    process.exit(1)
  }
  const dir = join(root, "app/modules", id)
  if (existsSync(dir)) {
    console.error(`✗ app/modules/${id} already exists.`)
    process.exit(1)
  }
  const name = title(id)
  const component = name.replace(/ /g, "")
  // --portal: also a page for guests at /portal/<slug>/<id>, and its tab.
  const portal = args.includes("--portal")
  const portalNavLine = portal
    ? `\n    portal: [{ label: "${name}", icon: IconBox }],`
    : ""
  const portalFiles: Record<string, string> = {
    "api/space/mine.ts": `// GET /api/spaces/<slug>/${id}/mine → what the caller may see, portal guests included
// who: "members" lets guests in: return only their own rows (member.id).
import { json } from "~grmcore/server/api/respond.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"

export const GET = spaceHandler({ who: "members" }, async () => json([]))
`,
    "portal/index.tsx": `// /portal/<slug>/${id}: what guests see
import { api } from "~/lib/api"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"

import type { Route } from "./+types/index"

export const meta = () => [
  { title: "${name}" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return {
    items: await api<unknown[]>(\`/api/spaces/\${params.slug}/${id}/mine\`),
  }
}

export default function ${component}Portal({ loaderData }: Route.ComponentProps) {
  return (
    <Section title="${name}" flush>
      {loaderData.items.length === 0 && (
        <SectionEmpty
          title="Nothing here yet"
          description="Build this page in app/modules/${id}/portal/index.tsx."
        />
      )}
    </Section>
  )
}
`,
  }
  const portalRows = portal
    ? `| \`portal/index.tsx\` | the guests' page, \`/portal/<slug>/${id}\` |
| \`api/space/mine.ts\` | \`GET /api/spaces/<slug>/${id}/mine\`, guests included |
`
    : ""
  const files: Record<string, string> = {
    ...(portal ? portalFiles : {}),
    "module.ts": `import { IconBox } from "@tabler/icons-react"

import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "${id}",
  title: "${name}",
  description: "What ${name} does, in one line.",
  nav: {
    space: [{ label: "${name}", icon: IconBox, order: 50 }],${portalNavLine}
  },
  // Add permissions when the module needs them, then grant them in
  // grmlin.config.ts → roles (docs.grmlin.org/modules §13, step 2):
  // permissions: { thing: ["create", "update", "delete"] },
})
`,
    "api/space/index.ts": `// GET /api/spaces/<slug>/${id} → this space's ${id}
// \`db\` only sees this space's rows (docs.grmlin.org/modules §8).
import { json } from "~grmcore/server/api/respond.server"
import { spaceHandler } from "~grmcore/server/spaces/space.server"

export const GET = spaceHandler({}, async () => json([]))
`,
    "space/index.tsx": `// /space/<slug>/${id}
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { api } from "~/lib/api"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"

import type { Route } from "./+types/index"

export const meta = () => [
  { title: "${name}" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return { items: await api<unknown[]>(\`/api/spaces/\${params.slug}/${id}\`) }
}

export default function ${name.replace(/ /g, "")}Page({ loaderData }: Route.ComponentProps) {
  const { items } = loaderData
  return (
    <>
      <PageHeader title="${name}" />
      <PageBody>
        <Section title="${name}" flush>
          {items.length === 0 && (
            <SectionEmpty
              title="Nothing here yet"
              description="Build this page in app/modules/${id}/space/index.tsx."
            />
          )}
        </Section>
      </PageBody>
    </>
  )
}
`,
    "README.md": `# ${id}

What ${name} does, at \`/space/<slug>/${id}\`.

| Path | What |
| --- | --- |
| \`module.ts\` | the manifest: nav, permissions, dependencies |
| \`space/index.tsx\` | the page |
| \`api/space/index.ts\` | \`GET /api/spaces/<slug>/${id}\` |
${portalRows}
Next: a table (\`schema.ts\`, then \`bun run grm:db:generate\`), server logic, Studio pages.
The full walk-through is docs.grmlin.org/modules §13.
`,
  }
  for (const [file, body] of Object.entries(files)) {
    const path = join(dir, file)
    mkdirSync(join(path, ".."), { recursive: true })
    writeFileSync(path, body)
    ok(`app/modules/${id}/${file}`)
  }
  await modules()
  console.log(
    `\nOpen /space/<slug>/${id}${portal ? ` and /portal/<slug>/${id}` : ""} (the dev server picks it up). Switch it off: grmlin.config.ts → modules.${id}: false\n`
  )
}

// ── grm:admin <email> ───────────────────────────────────────

function admin(email: string | undefined) {
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    console.error("Usage: bun run grm:admin you@example.com")
    process.exit(1)
  }
  const list = (readEnvFile(envFile).ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean)
  if (list.some((e) => e.toLowerCase() === email.toLowerCase())) {
    ok(`${email} is already in ADMIN_EMAILS`)
    return
  }
  writeEnvVar(envFile, "ADMIN_EMAILS", [...list, email].join(","))
  ok(`Added ${email} to ADMIN_EMAILS in .env.local`)
  console.log(
    dim(
      "    They can sign up even with sign-ups closed, and become a platform admin on\n" +
        "    their next sign-in. In production, set ADMIN_EMAILS on your host instead."
    )
  )
}

// ── grm:doctor ──────────────────────────────────────────────

/** The env a production build and deploy use: .env + .env.production + the shell. Never .env.local. */
const productionEnv = () =>
  ({
    ...readEnvFile(join(root, ".env")),
    ...readEnvFile(join(root, ".env.production")),
    ...process.env,
  }) as Record<string, string | undefined>

/**
 * `--production` checks .env + .env.production (what `grm:deploy` builds and
 * pushes) and is stricter: what's optional in dev is a problem live.
 * Returns the number of problems; the command exits with it.
 */
async function doctor(production = process.argv.includes("--production")) {
  const config = await loadGrmlinConfig(root)
  const env = production
    ? productionEnv()
    : ({
        ...readEnvFile(join(root, ".env")),
        ...readEnvFile(envFile),
        ...process.env,
      } as Record<string, string | undefined>)
  const has = (k: string) => Boolean(env[k]?.trim())
  let problems = 0
  const fail = (s: string) => (bad(s), problems++)
  /** Optional in dev, required live. */
  const live = (s: string) => (production ? fail(s) : warn(s))

  console.log(
    `\n${bold("Grmlin doctor")}${production ? " (production: .env + .env.production)" : ""}`
  )

  console.log(bold("\nTools"))
  // The real `node` (Bun reports its own Node version in process.versions).
  const node =
    spawnSync("node", ["--version"], { encoding: "utf8" }).stdout?.trim() ?? ""
  if (Number(node.match(/^v(\d+)/)?.[1] ?? 0) >= 24) ok(`Node ${node}`)
  else fail(`Node 24+ is needed (found ${node || "none"})`)
  if (existsSync(join(root, "node_modules"))) ok("Dependencies installed")
  else fail("Dependencies missing: bun install")

  console.log(bold("\nSettings"))
  if (production) {
    if (existsSync(join(root, ".env.production"))) ok(".env.production found")
    else
      fail(
        ".env.production missing: copy .env.example and fill in the live values"
      )
    if (env.APP_URL?.startsWith("https://")) ok(`APP_URL is ${env.APP_URL}`)
    else
      fail(
        `APP_URL must be your live https:// address (is ${env.APP_URL ?? "unset"})`
      )
  } else if (existsSync(envFile)) ok(".env.local found")
  else warn(".env.local missing: bun run grm:setup writes it")
  for (const c of credentials.filter((c) => c.required)) {
    if (has(c.key)) ok(c.key)
    else fail(`${c.key} missing. ${c.help}`)
  }
  if (
    (env.BETTER_AUTH_SECRET ?? "").length > 0 &&
    env.BETTER_AUTH_SECRET!.length < 32
  )
    fail("BETTER_AUTH_SECRET is under 32 characters: bun run grm:secret")
  if (has("ROOT_ADMIN_EMAIL") !== has("ROOT_ADMIN_PASSWORD"))
    fail("Set ROOT_ADMIN_EMAIL and ROOT_ADMIN_PASSWORD together (or neither)")
  else if (has("ROOT_ADMIN_PASSWORD") && env.ROOT_ADMIN_PASSWORD!.length < 12)
    fail("ROOT_ADMIN_PASSWORD is under 12 characters")
  else if (has("ROOT_ADMIN_EMAIL")) ok("Root admin (ROOT_ADMIN_EMAIL)")
  if (has("ADMIN_EMAILS") || has("ROOT_ADMIN_EMAIL"))
    ok(has("ADMIN_EMAILS") ? "ADMIN_EMAILS (Studio access)" : "Studio access: the root admin")
  else
    live(
      production
        ? "No ADMIN_EMAILS: nobody can open Studio"
        : "No ADMIN_EMAILS: only the dev login reaches Studio, and nobody will in production. bun run grm:admin you@example.com"
    )

  // Sign-in rate limits and the audit log key on the client's IP. On Netlify
  // and Cloudflare the platform sets a header the client can't forge; on a
  // Node server it's whatever the proxy in front sets, and x-forwarded-for
  // straight from the internet can be anything.
  if (config.target === "node" && production) {
    if (has("CLIENT_IP_HEADER")) ok(`CLIENT_IP_HEADER (${env.CLIENT_IP_HEADER})`)
    else
      live(
        "target is node but CLIENT_IP_HEADER isn't set: rate limits trust x-forwarded-for, which a client can fake without a proxy in front. Set it to the header your proxy writes (x-real-ip, cf-connecting-ip…)"
      )
  }

  console.log(bold("\nProviders"))
  const billing = config.billing?.provider
  if (billing) {
    const keys = {
      polar: ["POLAR_ACCESS_TOKEN", "POLAR_WEBHOOK_SECRET"],
      stripe: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
      paddle: [
        "PADDLE_API_KEY",
        "PADDLE_WEBHOOK_SECRET",
        "PUBLIC_PADDLE_CLIENT_TOKEN",
      ],
    }[billing]
    for (const k of keys)
      has(k)
        ? ok(k)
        : live(`${k} missing: checkout and webhooks are off until it's set`)
    // One id per paid plan and interval (grmcore/billing.ts).
    const needed = productKeys(config.billing.plans, billing)
    const missing = needed.filter((n) => !has(n.key))
    if (!needed.length) ok("No paid plans")
    else if (!missing.length)
      ok(`${needed.length} ${PROVIDER_LABEL[billing]} price id(s)`)
    else
      live(
        `${missing.length} of ${needed.length} price ids missing (${missing.map((m) => m.key).join(", ")}): bun run grm:billing sync`
      )
  }
  const auth = config.modules?.auth
  const providers = typeof auth === "object" ? (auth.providers ?? []) : []
  for (const p of providers) {
    const id = `${p.toUpperCase()}_CLIENT_ID`
    const secret = `${p.toUpperCase()}_CLIENT_SECRET`
    if (has(id) && has(secret)) ok(`${p} sign-in`)
    else if (has(id) || has(secret))
      fail(`${p} sign-in: set both ${id} and ${secret}`)
    else
      warn(
        `${p} sign-in is off: no ${id} / ${secret} (its button stays hidden until both are set)`
      )
  }
  if (has("RESEND_API_KEY")) ok("Email (Resend)")
  else
    live(
      production
        ? "No RESEND_API_KEY: sign-up, password reset and invite emails won't send"
        : "No RESEND_API_KEY: emails are printed to the server console"
    )
  const storage = [
    "STORAGE_ENDPOINT",
    "STORAGE_BUCKET",
    "STORAGE_ACCESS_KEY_ID",
    "STORAGE_SECRET_ACCESS_KEY",
  ]
  const set = storage.filter(has)
  if (set.length === storage.length) ok("File storage")
  else if (set.length)
    fail(
      `File storage half set up: missing ${storage.filter((k) => !has(k)).join(", ")}`
    )
  else warn("No file storage: uploads (logos, avatars, site images) are off")
  if (config.integrations?.errors === "sentry") {
    if (has("SENTRY_DSN") || has("PUBLIC_SENTRY_DSN"))
      ok("Error reporting (Sentry)")
    else
      warn(
        "integrations.errors is sentry but no SENTRY_DSN: errors only go to the logs"
      )
  }

  console.log(bold("\nDatabase"))
  if (!has("DATABASE_URL")) warn("Skipped: no DATABASE_URL")
  else {
    const pg = await import("pg")
    const url = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL!
    const client = new pg.default.Client({
      connectionString: url.replace(
        /sslmode=(require|prefer|verify-ca)\b/,
        "sslmode=verify-full"
      ),
      connectionTimeoutMillis: 15_000,
    })
    try {
      const started = Date.now()
      await client.connect()
      await client.query("select 1")
      ok(
        `Connected (${Date.now() - started} ms${Date.now() - started > 1500 ? ", likely waking from sleep" : ""})`
      )
      const journal = JSON.parse(
        readFileSync(join(root, "neon/migrations/meta/_journal.json"), "utf8")
      ) as { entries: unknown[] }
      const applied = await client
        .query<{ n: number }>(
          "select count(*)::int as n from drizzle.__drizzle_migrations"
        )
        .then((r) => r.rows[0]!.n)
        .catch(() => 0)
      const pending = journal.entries.length - applied
      if (pending <= 0) ok(`Migrations up to date (${applied})`)
      else
        fail(
          `${pending} migration(s) not applied: bun run ${production ? "grm:db:deploy (with the production URL)" : "grm:db:migrate"}`
        )
    } catch (error) {
      fail(`Can't connect: ${(error as Error).message}`)
    } finally {
      await client.end().catch(() => {})
    }
  }

  console.log(bold("\nModules"))
  const moduleIssues = await moduleProblems()
  if (!moduleIssues.length) ok("Boundaries and registries OK")
  else {
    for (const p of moduleIssues) fail(`${p.file}: ${p.message}`)
  }

  console.log(
    problems
      ? `\n\x1b[31m${problems} problem(s)\x1b[0m above. Dots (•) are optional.\n`
      : `\n\x1b[32mHealthy.\x1b[0m Dots (•) are optional extras.\n`
  )
  return problems
}

// ── grm:deploy ──────────────────────────────────────────────
// Builds on this machine, then uploads the result with the Netlify CLI
// (`--no-build`), so Netlify never runs a build: no build minutes, and a
// deploy only happens when you run this. Netlify's git auto-builds are
// switched off in netlify.toml (`ignore`).

const sh = (cmd: string, argv: string[], env?: NodeJS.ProcessEnv) =>
  spawnSync(cmd, argv, {
    cwd: root,
    stdio: "inherit",
    env: env ? { ...process.env, ...env } : process.env,
  }).status === 0

async function deploy() {
  const config = await loadGrmlinConfig(root)
  const prod = args.includes("--prod")
  const force = args.includes("--force")
  if (config.target !== "netlify" || config.mode !== "spa") {
    console.error(
      `✗ grm:deploy deploys mode "spa" + target "netlify". This project is ${config.mode} + ${config.target}: see docs.grmlin.org/deployment.`
    )
    process.exit(1)
  }
  if (spawnSync("netlify", ["--version"], { stdio: "ignore" }).status !== 0) {
    console.error(
      "✗ The Netlify CLI is missing: npm i -g netlify-cli, then netlify login"
    )
    process.exit(1)
  }
  if (!existsSync(join(root, ".netlify/state.json"))) {
    console.error(
      "✗ This folder isn't linked to a Netlify site yet. Run once:\n" +
        "    netlify link            (an existing site)\n" +
        "    netlify sites:create    (a new one)\n" +
        "  then bun run grm:deploy:env to send it your .env.production."
    )
    process.exit(1)
  }

  const problems = await doctor(true)
  if (problems && !force) {
    console.error(
      "Not deploying. Fix the problems above, or add --force to deploy anyway."
    )
    process.exit(1)
  }

  console.log(bold("\nBuild (on this machine, from .env + .env.production)"))
  // The whole build gets those values, not only the public config: the steps
  // after Vite (grmcore/build.ts: _redirects from PROXY_*) and prerendered
  // files (robots.txt: PROXY_SITEMAPS) read process.env, as they do in a
  // Netlify build with its environment variables.
  if (!sh("bun", ["run", "build"], { ...productionEnv(), NODE_ENV: "production" }))
    process.exit(1)

  const commit = spawnSync("git", ["log", "-1", "--format=%h %s"], {
    cwd: root,
    encoding: "utf8",
  }).stdout?.trim()
  console.log(bold(`\nUpload (${prod ? "production" : "preview"})`))
  const ok = sh("netlify", [
    "deploy",
    "--no-build",
    "--dir",
    "build/client",
    "--functions",
    "build/functions",
    ...(prod ? ["--prod"] : []),
    ...(commit ? ["--message", commit.slice(0, 120)] : []),
  ])
  if (!ok) process.exit(1)
  if (!prod)
    console.log(
      dim(
        "\nThat was a preview (its own URL above). Live: bun run grm:deploy --prod\n"
      )
    )
}

/** Send .env.production to the Netlify site: the functions read it at runtime. */
function deployEnv() {
  const file = join(root, ".env.production")
  if (!existsSync(file)) {
    console.error(
      "✗ No .env.production: copy .env.example and fill in the live values."
    )
    process.exit(1)
  }
  if (!existsSync(join(root, ".netlify/state.json"))) {
    console.error(
      "✗ Link a Netlify site first: netlify link (or netlify sites:create)"
    )
    process.exit(1)
  }
  const keys = Object.keys(readEnvFile(file))
  console.log(
    `Sending ${keys.length} variable(s) to Netlify: ${keys.join(", ")}`
  )
  if (!sh("netlify", ["env:import", file])) process.exit(1)
  ok("Done. They apply from the next deploy: bun run grm:deploy --prod")
}

// ── grm:billing sync ────────────────────────────────────────

async function billing(sub: string | undefined) {
  if (sub !== "sync") {
    bad("Usage: bun run grm:billing sync [--dry-run]")
    process.exit(1)
  }
  const dryRun = process.argv.includes("--dry-run")
  const config = await loadGrmlinConfig(root)
  // Like the app: .env, then .env.local, and the real environment wins.
  const env = {
    ...readEnvFile(join(root, ".env")),
    ...readEnvFile(envFile),
    ...process.env,
  }
  try {
    const { provider, lines } = await syncBilling(config, {
      env,
      fetch,
      dryRun,
      write: (key, value) => writeEnvVar(envFile, key, value),
    })
    console.log(
      `\n${bold(`${provider}${dryRun ? " (dry run: nothing changes)" : ""}`)}`
    )
    if (!lines.length)
      warn(
        "No paid plans: add a price to a plan in grmlin.config.ts → billing.plans."
      )
    for (const l of lines) {
      const what = `${l.label.padEnd(24)} ${dim(l.key)} ${l.id ?? ""}`
      if (l.status === "differs") bad(`${what}\n      ${l.note}`)
      else if (l.status === "would create")
        warn(`${what} ${dim("would create")}`)
      else ok(`${what} ${dim(l.status)}`)
    }
    if (
      !dryRun &&
      lines.some((l) => l.status === "created" || l.status === "reused")
    )
      console.log(
        dim(
          "\n  Ids saved to .env.local. Restart the dev server to pick them up."
        )
      )
    console.log(`\n${bold("Then, at the provider:")}`)
    for (const step of nextSteps(
      config,
      env.APP_URL || "http://localhost:5173"
    ))
      warn(step)
    console.log()
    if (lines.some((l) => l.status === "differs")) process.exit(1)
  } catch (error) {
    bad((error as Error).message)
    process.exit(1)
  }
}

// ── Dispatch ────────────────────────────────────────────────

const [command, ...args] = process.argv.slice(2)
switch (command) {
  case undefined:
  case "help":
    help()
    break
  case "modules":
    await modules()
    break
  case "check":
    await check()
    break
  case "make":
    await make(args[0])
    break
  case "scrap":
    await scrap(args[0])
    break
  case "restore":
    await restore(args[0])
    break
  case "admin":
    admin(args[0])
    break
  case "doctor":
    process.exit((await doctor()) ? 1 : 0)
  case "deploy":
    await deploy()
    break
  case "deploy-env":
    deployEnv()
    break
  case "billing":
    await billing(args[0])
    break
  default:
    console.error(`Unknown command "${command}".`)
    help()
    process.exit(1)
}
