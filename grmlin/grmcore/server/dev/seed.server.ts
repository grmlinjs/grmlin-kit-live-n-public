// ============================================================
// Dev personas for one-click login (dev server only)
// ============================================================
// Loaded by the Grmlin Vite plugin for POST /__grmlin/api/dev-login. Creates
// (once) three verified accounts so you can try every level of the app:
//   admin  → platform admin          → /studio
//   user   → owner of "Grmlin Inc"   → /space/grmlin
//   guest  → guest of "Grmlin Inc"   → /portal/grmlin
// Written straight to the database (no emails). Never runs in production.
// The fuller demo data (team, sites, other tenants) is ./demo-data.server.ts
// (bun run grm:db:seed).
// ============================================================

import { randomUUID } from "node:crypto"
import { join } from "node:path"

import { hashPassword } from "better-auth/crypto"
import { and, eq } from "drizzle-orm"

import { db, schema } from "~neon/db.server"
import { readEnvFile } from "~grmcore/studio/env-file"
import { env } from "~grmcore/server/env.server"

export type Persona = "admin" | "user" | "guest"

export const DEV_PASSWORD = "grmlin-dev-password"

/** Host and database of a Postgres URL, the pooler and the direct one alike. */
export function databaseIdentity(url: string | undefined) {
  if (!url) return ""
  try {
    const u = new URL(url)
    return `${u.hostname.replace("-pooler.", ".")}${u.pathname}`
  } catch {
    return ""
  }
}

/**
 * The dev login and the demo seed write users with a published password
 * (DEV_PASSWORD) and an admin. Never into the live database: refuse when the
 * dev server's database is the one in .env.production (a common slip when one
 * Neon branch serves both).
 */
export function assertNotProductionDatabase() {
  const live = readEnvFile(join(process.cwd(), ".env.production"))
  const here = databaseIdentity(env().DATABASE_URL)
  const prod = [live.DATABASE_URL, live.DATABASE_URL_UNPOOLED].map(
    databaseIdentity
  )
  if (here && prod.includes(here))
    throw new Error(
      "Dev login and demo data are off: DATABASE_URL points at your production database (the one in .env.production). Point .env.local at a dev branch (neon checkout dev)."
    )
}
/** The demo tenant: the company Grmlin Inc, which makes a product called "Whatever". */
export const WORKSPACE = {
  name: "Grmlin Inc",
  slug: "grmlin",
  logo: "/seed/grmlin-logo.webp",
}

export const personas: Record<
  Persona,
  {
    name: string
    email: string
    role: string
    workspaceRole?: string
    home: string
  }
> = {
  admin: {
    name: "Dev Admin",
    email: "admin@example.com",
    role: "admin",
    home: "/studio",
  },
  user: {
    name: "Ada Owner",
    email: "owner@example.com",
    role: "user",
    workspaceRole: "owner",
    home: "/space",
  },
  guest: {
    name: "Cal Client",
    email: "client@example.com",
    role: "user",
    workspaceRole: "guest",
    home: `/portal/${WORKSPACE.slug}`,
  },
}

export async function ensureUser(p: {
  name: string
  email: string
  role: string
  image?: string
}) {
  const d = db()
  const [existing] = await d
    .select()
    .from(schema.user)
    .where(eq(schema.user.email, p.email))
    .limit(1)
  if (existing) return existing.id
  const id = randomUUID()
  await d.insert(schema.user).values({
    id,
    name: p.name,
    email: p.email,
    emailVerified: true,
    role: p.role,
    image: p.image,
  })
  await d.insert(schema.account).values({
    id: randomUUID(),
    accountId: id,
    providerId: "credential",
    userId: id,
    password: await hashPassword(DEV_PASSWORD),
  })
  return id
}

export async function ensureWorkspace(
  w: {
    name: string
    slug: string
    logo?: string
  } = WORKSPACE
) {
  const d = db()
  const bySlug = (slug: string) =>
    d
      .select()
      .from(schema.organization)
      .where(eq(schema.organization.slug, slug))
      .limit(1)
  const [existing] = await bySlug(w.slug)
  if (existing) return existing.id
  // Earlier versions seeded "Acme Inc" (slug acme): rename it, keeping its data.
  if (w.slug === WORKSPACE.slug) {
    const [old] = await bySlug("acme")
    if (old) {
      await d
        .update(schema.organization)
        .set({ name: w.name, slug: w.slug, logo: w.logo })
        .where(eq(schema.organization.id, old.id))
      return old.id
    }
  }
  const id = randomUUID()
  await d.insert(schema.organization).values({ id, ...w })
  return id
}

/** In the space with this role (resets a role changed while trying things out). */
export async function ensureMember(
  organizationId: string,
  userId: string,
  role: string
) {
  const d = db()
  const [existing] = await d
    .select()
    .from(schema.member)
    .where(
      and(
        eq(schema.member.organizationId, organizationId),
        eq(schema.member.userId, userId)
      )
    )
    .limit(1)
  if (!existing)
    await d
      .insert(schema.member)
      .values({ id: randomUUID(), organizationId, userId, role })
  else if (existing.role !== role)
    await d
      .update(schema.member)
      .set({ role })
      .where(eq(schema.member.id, existing.id))
}

/** Make sure all personas exist; return the login for the one asked for. */
export async function devLogin(persona: Persona) {
  assertNotProductionDatabase()
  const ids = {
    admin: await ensureUser(personas.admin),
    user: await ensureUser(personas.user),
    guest: await ensureUser(personas.guest),
  }
  const workspaceId = await ensureWorkspace()
  await ensureMember(workspaceId, ids.user, "owner")
  await ensureMember(workspaceId, ids.guest, "guest")
  const p = personas[persona]
  return { email: p.email, password: DEV_PASSWORD, home: p.home }
}
