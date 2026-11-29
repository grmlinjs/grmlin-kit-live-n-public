// ============================================================
// Grmlin Studio API (dev server only): /__grmlin/api/*
// ============================================================
// Reads and writes files in your repo: grmlin.config.ts, .env.local,
// content/, app/config/site.ts, app/app.css, public/uploads/. It exists only
// inside `react-router dev` (see vite-plugin.ts) and is never built or deployed.
// Every change is a normal file edit, so git shows it like any other diff.
// ============================================================

import { spawn } from "node:child_process"
import { randomBytes } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { dirname, join, normalize, relative, sep } from "node:path"

import { loadFile, writeFile } from "magicast"
import { getDefaultExportOptions } from "magicast/helpers"
import { stringify as toYaml, parse as parseYaml } from "yaml"

import type { GrmlinConfig } from "../config.ts"
import { isEnabled } from "../modules/generate.ts"
import { scanModules } from "../modules/scan.ts"
import { scanContent } from "../content.ts"
import { readEnvFile, mask, writeEnvVar } from "./env-file.ts"
import { credentials, type Credential, type EnvStatus } from "./registry.ts"
import { productKeys, type BillingProviderName } from "../billing.ts"

/** The chosen provider's keys (grmlin.config.ts → billing.provider). */
const PROVIDER_KEYS: Record<BillingProviderName, Credential[]> = {
  polar: [
    {
      key: "POLAR_ACCESS_TOKEN",
      label: "Polar access token",
      group: "Billing",
      secret: true,
      help: "An organization access token. Sandbox and production have separate tokens.",
      url: "https://polar.sh/docs/integrate/oat",
      test: "polar",
    },
    {
      key: "POLAR_WEBHOOK_SECRET",
      label: "Polar webhook secret",
      group: "Billing",
      secret: true,
      help: "From the webhook you add in Polar, pointing at <APP_URL>/api/webhooks/polar.",
    },
    {
      key: "POLAR_ENVIRONMENT",
      label: "Polar environment",
      group: "Billing",
      help: "sandbox (default) or production. Use production with a production token.",
      placeholder: "sandbox",
    },
  ],
  stripe: [
    {
      key: "STRIPE_SECRET_KEY",
      label: "Stripe secret key",
      group: "Billing",
      secret: true,
      help: "sk_test_… while testing, sk_live_… in production.",
      url: "https://dashboard.stripe.com/apikeys",
      test: "stripe",
    },
    {
      key: "STRIPE_WEBHOOK_SECRET",
      label: "Stripe webhook secret",
      group: "Billing",
      secret: true,
      help: "whsec_… from the endpoint you add in Stripe, pointing at <APP_URL>/api/webhooks/stripe.",
    },
  ],
  paddle: [
    {
      key: "PADDLE_API_KEY",
      label: "Paddle API key",
      group: "Billing",
      secret: true,
      help: "Paddle → Developer tools → Authentication. Sandbox (pdl_sdbx_…) and live (pdl_live_…) keys differ.",
      url: "https://developer.paddle.com/api-reference/about/authentication",
      test: "paddle",
    },
    {
      key: "PADDLE_ENVIRONMENT",
      label: "Paddle environment",
      group: "Billing",
      help: "sandbox (default) or production, matching the API key.",
      placeholder: "sandbox",
    },
    {
      key: "PUBLIC_PADDLE_CLIENT_TOKEN",
      label: "Paddle client-side token",
      group: "Billing",
      help: "Paddle → Developer tools → Authentication → Client-side tokens (test_… or live_…). Public on purpose: Paddle.js on /billing/pay uses it.",
    },
    {
      key: "PADDLE_WEBHOOK_SECRET",
      label: "Paddle webhook secret",
      group: "Billing",
      secret: true,
      help: "From the notification destination you add in Paddle → Developer tools → Notifications, pointing at <APP_URL>/api/webhooks/paddle.",
    },
  ],
}

/**
 * Billing rows for the chosen provider: its keys, then one row per
 * product/price id the configured plans need, e.g. POLAR_PRODUCT_PRO_MONTHLY.
 * `bun run grm:billing sync` fills those in for you.
 */
function billingCredentials(config: GrmlinConfig): Credential[] {
  const p = config.billing.provider
  if (!p) return []
  const what = {
    polar: "Polar product id",
    stripe: "Stripe price id (price_…)",
    paddle: "Paddle price id (pri_…)",
  }[p]
  return [
    ...PROVIDER_KEYS[p],
    ...productKeys(config.billing.plans, p).map(({ plan, interval, key }) => ({
      key,
      label: `${plan.name} · ${interval}`,
      group: "Billing" as const,
      help: `${what} for ${plan.name}${interval === "lifetime" ? ", paid once" : ` billed ${interval}`}. bun run grm:billing sync creates it.`,
      placeholder: {
        polar: "00000000-0000-…",
        stripe: "price_…",
        paddle: "pri_…",
      }[p],
    })),
  ]
}

export type StudioContext = { root: string; envFile: string }

const json = (data: unknown, status = 200) => Response.json(data, { status })
const bad = (message: string, status = 400) => json({ error: message }, status)

const plain = <T>(proxy: unknown): T => JSON.parse(JSON.stringify(proxy))

async function readConfig(ctx: StudioContext) {
  const mod = await loadFile(join(ctx.root, "grmlin.config.ts"))
  return { mod, options: getDefaultExportOptions(mod) }
}

/** Apply `{ path: ["modules", "blog"], value: false }` patches to grmlin.config.ts. */
async function patchConfig(
  ctx: StudioContext,
  patches: { path: string[]; value: unknown }[]
) {
  const { mod, options } = await readConfig(ctx)
  for (const { path, value } of patches) {
    if (
      !path.length ||
      path.some((p) => p === "__proto__" || p === "constructor")
    )
      throw new Error("Bad path")
    let target = options as Record<string, unknown>
    for (const key of path.slice(0, -1))
      target = target[key] as Record<string, unknown>
    target[path.at(-1)!] = value
  }
  await writeFile(mod, join(ctx.root, "grmlin.config.ts"))
}

function envStatus(ctx: StudioContext, extra: Credential[] = []): EnvStatus {
  const file = readEnvFile(ctx.envFile)
  return Object.fromEntries(
    [...credentials, ...extra].map((c) => {
      const value = file[c.key] ?? ""
      return [
        c.key,
        value
          ? c.secret
            ? { set: true, masked: mask(value) }
            : { set: true, value }
          : { set: false },
      ]
    })
  )
}

function neonInfo(ctx: StudioContext) {
  const file = join(ctx.root, ".neon")
  if (!existsSync(file)) return null
  try {
    return JSON.parse(readFileSync(file, "utf8")) as {
      projectId?: string
      branch?: string
      orgId?: string
    }
  } catch {
    return null
  }
}

async function testDatabase(url: string | undefined) {
  if (!url) return { ok: false, message: "DATABASE_URL is not set." }
  const { default: pg } = await import("pg")
  const client = new pg.Client({
    connectionString: url,
    connectionTimeoutMillis: 8000,
  })
  try {
    await client.connect()
    const { rows } = await client.query<{ version: string }>("select version()")
    return { ok: true, message: rows[0]?.version.split(",")[0] ?? "Connected" }
  } catch (e) {
    return { ok: false, message: (e as Error).message }
  } finally {
    await client.end().catch(() => {})
  }
}

async function testResend(key: string | undefined) {
  if (!key) return { ok: false, message: "RESEND_API_KEY is not set." }
  const res = await fetch("https://api.resend.com/domains", {
    headers: { Authorization: `Bearer ${key}` },
  })
  if (!res.ok)
    return {
      ok: false,
      message: `Resend says ${res.status}: ${(await res.text()).slice(0, 120)}`,
    }
  const { data } = (await res.json()) as {
    data: { name: string; status: string }[]
  }
  const verified = data
    .filter((d) => d.status === "verified")
    .map((d) => d.name)
  return {
    ok: true,
    message: verified.length
      ? `Verified domains: ${verified.join(", ")}`
      : "Key works, but no verified domain yet.",
  }
}

async function testPolar(token: string | undefined, environment = "sandbox") {
  if (!token) return { ok: false, message: "POLAR_ACCESS_TOKEN is not set." }
  const base =
    environment === "production"
      ? "https://api.polar.sh"
      : "https://sandbox-api.polar.sh"
  const res = await fetch(`${base}/v1/products/?limit=100`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok)
    return {
      ok: false,
      message: `Polar (${environment}) says ${res.status}. Is the token for ${environment}?`,
    }
  const { items } = (await res.json()) as {
    items: { id: string; name: string }[]
  }
  return {
    ok: true,
    message: `Connected to Polar ${environment}. Products: ${items.map((p) => `${p.name} (${p.id})`).join(", ") || "none yet"}`,
  }
}

/** Round trip: write a tiny file, read it back from the public URL, delete it. */
async function testStorage(env: Record<string, string>) {
  const need = [
    "STORAGE_ENDPOINT",
    "STORAGE_BUCKET",
    "STORAGE_ACCESS_KEY_ID",
    "STORAGE_SECRET_ACCESS_KEY",
    "STORAGE_PUBLIC_URL",
  ].filter((k) => !env[k])
  if (need.length) return { ok: false, message: `Missing ${need.join(", ")}` }
  const { AwsClient } = await import("aws4fetch")
  const client = new AwsClient({
    accessKeyId: env.STORAGE_ACCESS_KEY_ID!,
    secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY!,
    service: "s3",
    region: env.STORAGE_REGION || "auto",
  })
  const key = `grmlin-studio-test-${Date.now()}.txt`
  const object = `${env.STORAGE_ENDPOINT!.replace(/\/$/, "")}/${env.STORAGE_BUCKET}/${key}`
  try {
    const put = await client.fetch(object, {
      method: "PUT",
      body: "ok",
      headers: { "Content-Type": "text/plain" },
    })
    if (!put.ok) return { ok: false, message: `Write failed (${put.status})` }
    const pub = await fetch(
      `${env.STORAGE_PUBLIC_URL!.replace(/\/$/, "")}/${key}`
    )
    await client.fetch(object, { method: "DELETE" })
    return pub.ok
      ? { ok: true, message: "Write, public read and delete all work" }
      : {
          ok: false,
          message: `Written, but the public URL answered ${pub.status}: is the bucket public?`,
        }
  } catch (error) {
    return { ok: false, message: (error as Error).message }
  }
}

async function testStripe(key: string | undefined) {
  if (!key) return { ok: false, message: "STRIPE_SECRET_KEY is not set." }
  const res = await fetch(
    "https://api.stripe.com/v1/prices?active=true&limit=20",
    { headers: { Authorization: `Bearer ${key}` } }
  )
  if (!res.ok) return { ok: false, message: `Stripe says ${res.status}.` }
  const { data } = (await res.json()) as {
    data: { id: string; nickname: string | null; unit_amount: number | null }[]
  }
  return {
    ok: true,
    message: `Connected to Stripe${key.startsWith("sk_test") ? " (test mode)" : ""}. Prices: ${data.map((p) => p.id).join(", ") || "none yet"}`,
  }
}

async function testPaddle(key: string | undefined, environment = "sandbox") {
  if (!key) return { ok: false, message: "PADDLE_API_KEY is not set." }
  const base =
    environment === "production"
      ? "https://api.paddle.com"
      : "https://sandbox-api.paddle.com"
  const res = await fetch(`${base}/prices?status=active&per_page=50`, {
    headers: { Authorization: `Bearer ${key}`, "Paddle-Version": "1" },
  })
  if (!res.ok)
    return {
      ok: false,
      message: `Paddle (${environment}) says ${res.status}. Is the key for ${environment}?`,
    }
  const { data } = (await res.json()) as {
    data: { id: string; description: string }[]
  }
  return {
    ok: true,
    message: `Connected to Paddle ${environment}. Prices: ${data.map((p) => p.id).join(", ") || "none yet"}`,
  }
}

async function migrationStatus(
  ctx: StudioContext,
  env: Record<string, string>
) {
  const journalFile = join(ctx.root, "neon/migrations/meta/_journal.json")
  const files = existsSync(journalFile)
    ? (
        JSON.parse(readFileSync(journalFile, "utf8")).entries as {
          tag: string
        }[]
      ).map((e) => e.tag)
    : []
  const url = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL
  if (!url)
    return {
      files,
      applied: null as number | null,
      error: "DATABASE_URL is not set.",
    }
  const { default: pg } = await import("pg")
  const client = new pg.Client({
    connectionString: url,
    connectionTimeoutMillis: 8000,
  })
  try {
    await client.connect()
    const { rows } = await client
      .query<{ n: number }>(
        "select count(*)::int as n from drizzle.__drizzle_migrations"
      )
      .catch(() => ({ rows: [{ n: 0 }] }))
    return { files, applied: rows[0]?.n ?? 0, error: null }
  } catch (e) {
    return { files, applied: null, error: (e as Error).message }
  } finally {
    await client.end().catch(() => {})
  }
}

function run(ctx: StudioContext, command: string, args: string[]) {
  return new Promise<{ ok: boolean; output: string }>((resolve) => {
    const child = spawn(command, args, { cwd: ctx.root, env: process.env })
    let output = ""
    child.stdout.on("data", (d) => (output += d))
    child.stderr.on("data", (d) => (output += d))
    child.on("close", (code) =>
      resolve({
        ok: code === 0,
        output: output.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "").trim(),
      })
    )
    child.on("error", (e) => resolve({ ok: false, output: e.message }))
  })
}

// ── Content ─────────────────────────────────────────────────

/** Resolve a repo-relative content path, refusing anything outside a collection folder. */
function contentPath(ctx: StudioContext, config: GrmlinConfig, file: string) {
  const full = normalize(join(ctx.root, file))
  const dirs = Object.values(config.content).map(
    (c) => normalize(join(ctx.root, c.dir)) + sep
  )
  if (!dirs.some((d) => full.startsWith(d)) || !full.endsWith(".mdx"))
    throw new Error("Not a content file")
  return full
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

function readContentFile(full: string) {
  const source = readFileSync(full, "utf8")
  const match = source.match(FRONTMATTER)
  return {
    frontmatter: (match ? parseYaml(match[1]) : {}) ?? {},
    body: match ? source.slice(match[0].length) : source,
  }
}

function writeContentFile(
  full: string,
  frontmatter: Record<string, unknown>,
  body: string
) {
  const clean = Object.fromEntries(
    Object.entries(frontmatter).filter(
      ([, v]) =>
        v !== "" &&
        v !== null &&
        v !== undefined &&
        !(Array.isArray(v) && !v.length)
    )
  )
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(
    full,
    `---\n${toYaml(clean).trim()}\n---\n\n${body.replace(/^\n+/, "")}`
  )
}

// ── Site settings ───────────────────────────────────────────

const SITE_FIELDS = ["tagline", "description", "email"] as const
const SOCIAL_FIELDS = ["github", "x", "youtube", "linkedin"] as const
// The brand colour: --primary in app/app.css's :root block (the light theme;
// --ring and the sidebar follow it). .dark keeps its own value.
const PRIMARY_RE = /(:root\s*\{[^}]*?--primary:\s*)([^;]+)(;)/

// ── Router ──────────────────────────────────────────────────

export async function handleStudioApi(
  request: Request,
  ctx: StudioContext
): Promise<Response> {
  const url = new URL(request.url)
  const path = url.pathname.replace(/^\/__grmlin\/api/, "")
  const method = request.method
  const body =
    method === "GET" || method === "DELETE"
      ? null
      : request.headers.get("content-type")?.includes("json")
        ? await request.json()
        : null

  try {
    if (method === "GET" && path === "/state") {
      const { options } = await readConfig(ctx)
      const env = readEnvFile(ctx.envFile)
      const config = plain<GrmlinConfig>(options)
      const extraCredentials = billingCredentials(config)
      return json({
        config,
        env: envStatus(ctx, extraCredentials),
        extraCredentials,
        neon: neonInfo(ctx),
        envFile: relative(ctx.root, ctx.envFile),
        hasAuthSecret: (env.BETTER_AUTH_SECRET ?? "").length >= 32,
        // Every folder in app/modules, on or off (grmlin.config.ts → modules).
        modules: scanModules(ctx.root).map((m) => ({
          id: m.id,
          title: m.title ?? m.id,
          description: m.description ?? "",
          dependsOn: m.dependsOn,
          enabled: isEnabled(config, m.id),
        })),
      })
    }

    if (method === "POST" && path === "/config") {
      await patchConfig(ctx, body.patches)
      return json({ ok: true, restarting: true })
    }

    if (method === "POST" && path === "/env") {
      const { key, value } = body as { key: string; value: string | null }
      if (!/^[A-Z][A-Z0-9_]*$/.test(key)) return bad("Invalid variable name")
      writeEnvVar(ctx.envFile, key, value === "" ? null : value)
      const { options } = await readConfig(ctx)
      return json({
        ok: true,
        env: envStatus(ctx, billingCredentials(plain<GrmlinConfig>(options))),
      })
    }

    if (method === "POST" && path === "/env/generate-secret") {
      const key =
        typeof body?.key === "string" ? body.key : "BETTER_AUTH_SECRET"
      if (!credentials.some((c) => c.key === key && c.generate))
        return bad(`${key} can't be generated`)
      writeEnvVar(ctx.envFile, key, randomBytes(32).toString("base64url"))
      const { options } = await readConfig(ctx)
      return json({
        ok: true,
        env: envStatus(ctx, billingCredentials(plain<GrmlinConfig>(options))),
      })
    }

    if (method === "POST" && path.startsWith("/test/")) {
      const env = readEnvFile(ctx.envFile)
      const what = path.slice("/test/".length)
      if (what === "database") return json(await testDatabase(env.DATABASE_URL))
      if (what === "resend") return json(await testResend(env.RESEND_API_KEY))
      if (what === "polar")
        return json(
          await testPolar(env.POLAR_ACCESS_TOKEN, env.POLAR_ENVIRONMENT)
        )
      if (what === "stripe")
        return json(await testStripe(env.STRIPE_SECRET_KEY))
      if (what === "paddle")
        return json(
          await testPaddle(env.PADDLE_API_KEY, env.PADDLE_ENVIRONMENT)
        )
      if (what === "storage") return json(await testStorage(env))
      if (what === "sentry") {
        const { sendToSentry } =
          await import("../server/monitoring/report.server.ts")
        const result = await sendToSentry(
          new Error("Grmlin Studio test event: Sentry is connected"),
          { dsn: env.SENTRY_DSN, tags: { source: "studio-test" } }
        )
        return json(
          result.ok
            ? { ok: true, message: `${result.message}. Check Sentry → Issues.` }
            : result
        )
      }
      return bad("Unknown test")
    }

    if (method === "GET" && path === "/content") {
      const { options } = await readConfig(ctx)
      const config = plain<GrmlinConfig>(options)
      const { index } = scanContent(config, ctx.root, { includeDrafts: true })
      return json({ collections: config.content, entries: index.entries })
    }

    if (path === "/content/file") {
      const { options } = await readConfig(ctx)
      const config = plain<GrmlinConfig>(options)
      if (method === "GET") {
        const full = contentPath(
          ctx,
          config,
          url.searchParams.get("path") ?? ""
        )
        if (!existsSync(full)) return bad("Not found", 404)
        return json(readContentFile(full))
      }
      if (method === "POST") {
        const full = contentPath(ctx, config, body.path)
        if (body.create && existsSync(full))
          return bad("A file with that name already exists")
        writeContentFile(full, body.frontmatter ?? {}, body.body ?? "")
        return json({ ok: true })
      }
      if (method === "DELETE") {
        const full = contentPath(
          ctx,
          config,
          url.searchParams.get("path") ?? ""
        )
        rmSync(full)
        return json({ ok: true })
      }
    }

    if (method === "POST" && path === "/upload") {
      const form = await request.formData()
      const file = form.get("file")
      if (!(file instanceof File)) return bad("No file")
      const safe = file.name
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, "-")
        .replace(/^-+/, "")
      if (!/\.(png|jpe?g|webp|gif|svg|avif)$/.test(safe))
        return bad("Images only")
      const dir = join(ctx.root, "public/uploads")
      mkdirSync(dir, { recursive: true })
      writeFileSync(join(dir, safe), Buffer.from(await file.arrayBuffer()))
      return json({ ok: true, url: `/uploads/${safe}` })
    }

    if (path === "/site") {
      const siteFile = join(ctx.root, "app/config/site.ts")
      const cssFile = join(ctx.root, "app/app.css")
      const mod = await loadFile(siteFile)
      const site = mod.exports.siteConfig as Record<string, unknown> & {
        social: Record<string, string>
      }
      if (method === "GET") {
        const css = readFileSync(cssFile, "utf8")
        return json({
          ...Object.fromEntries(SITE_FIELDS.map((k) => [k, site[k] ?? ""])),
          social: plain(site.social),
          primary: css.match(PRIMARY_RE)?.[2]?.trim() ?? "",
        })
      }
      if (method === "POST") {
        for (const k of SITE_FIELDS)
          if (typeof body[k] === "string") site[k] = body[k]
        for (const k of SOCIAL_FIELDS)
          if (typeof body.social?.[k] === "string")
            site.social[k] = body.social[k]
        await writeFile(mod, siteFile)
        if (typeof body.primary === "string" && body.primary.trim()) {
          const css = readFileSync(cssFile, "utf8")
          writeFileSync(
            cssFile,
            css.replace(PRIMARY_RE, `$1${body.primary.trim()}$3`)
          )
        }
        return json({ ok: true })
      }
    }

    if (method === "GET" && path === "/database") {
      const env = readEnvFile(ctx.envFile)
      return json({
        neon: neonInfo(ctx),
        migrations: await migrationStatus(ctx, env),
      })
    }

    if (method === "POST" && path === "/database/migrate") {
      return json(
        await run(ctx, "bunx", [
          "drizzle-kit",
          "migrate",
          "--config",
          "neon/drizzle.config.ts",
        ])
      )
    }

    return bad("Not found", 404)
  } catch (error) {
    return bad((error as Error).message, 500)
  }
}
