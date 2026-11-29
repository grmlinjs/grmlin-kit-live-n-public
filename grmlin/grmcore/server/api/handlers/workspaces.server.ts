// Tenancy endpoints: who belongs where, and the public face of a workspace.
import { and, count, desc, eq, gte, ilike, inArray, or, sql } from "drizzle-orm"

import { effectivePlan } from "~/features/billing/billing-plans"
import config from "~grmcore/current"
import { safeDecode } from "~grmcore/modules/api"
import { db, schema } from "~neon/db.server"
import {
  requireApiAdmin,
  requireApiSession,
} from "~grmcore/server/auth/session.server"
import { PORTAL_ROLES } from "~grmcore/server/spaces/roles.server"
import { moduleServers } from "~/modules/registry.server.generated"
import { findSpace } from "~grmcore/server/spaces/slugs.server"
import { auth } from "~grmcore/server/auth/auth.server"
import { withLock } from "~grmcore/server/locks/lock.server"
import { toSpaceSlug } from "~grmcore/spaces"

const { member, organization, subscription, user } = schema

/** Members who are outside people (grmlin.config.ts → roles, portal: true). */
const isGuest = PORTAL_ROLES.length
  ? inArray(schema.member.role, PORTAL_ROLES)
  : sql`false`

/** GET /api/me/workspaces → the signed-in user's memberships, with roles and plan. */
export async function myWorkspaces(request: Request) {
  const session = await requireApiSession(request)
  if (session instanceof Response) return session
  const rows = await db()
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      logo: organization.logo,
      role: member.role,
      subscriptionPlan: subscription.plan,
      subscriptionStatus: subscription.status,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .leftJoin(subscription, eq(subscription.spaceId, organization.id))
    .where(eq(member.userId, session.user.id))
    .orderBy(organization.name)
  return Response.json(
    rows.map(({ subscriptionPlan, subscriptionStatus, ...m }) => ({
      ...m,
      // Same rule as the server's currentPlan(): see app/features/billing/billing-plans.ts
      plan: effectivePlan(
        subscriptionPlan && subscriptionStatus
          ? { plan: subscriptionPlan, status: subscriptionStatus }
          : null,
        config.billing.freePlan
      ),
    }))
  )
}

/**
 * The address is taken: Grmlin's own check (SLUG_TAKEN, also old addresses
 * kept for renamed spaces) or Better Auth's, which runs first for a slug a
 * live space already has (ORGANIZATION_ALREADY_EXISTS).
 */
export function slugTaken(error: unknown) {
  const code = (error as { body?: { code?: string } } | null)?.body?.code
  return code === "SLUG_TAKEN" || code === "ORGANIZATION_ALREADY_EXISTS"
}

/** A first space's address from the person's name, then a few random tails. */
function personalSlugs(user: { name: string; email: string }) {
  const first = user.name.trim().split(/\s+/)[0] || user.email.split("@")[0]!
  // A one-letter name makes a slug too short to use (2–40 characters).
  const suggested = toSpaceSlug(user.name || first)
  const base = suggested.length >= 2 ? suggested : "space"
  const tail = () => `${base.slice(0, 33)}-${crypto.randomUUID().slice(0, 6)}`
  return { name: `${first}'s space`, slugs: [base, tail(), tail(), tail()] }
}

/**
 * POST /api/me/personal-space → { slug } of the space just made, or
 * { slug: null } when the account is in a space already. Every account gets
 * somewhere to work. Under a lock per user, so two tabs or two devices opening
 * /space at once make one space, not two.
 */
export async function personalSpace(request: Request) {
  const session = await requireApiSession(request)
  if (session instanceof Response) return session
  const { user } = session
  const slug = await withLock(`personal-space:${user.id}`, async () => {
    const [existing] = await db()
      .select({ id: member.id })
      .from(member)
      .where(eq(member.userId, user.id))
      .limit(1)
    if (existing) return null
    const { name, slugs } = personalSlugs(user)
    for (const candidate of slugs) {
      try {
        const created = await auth().api.createOrganization({
          body: { name, slug: candidate },
          headers: request.headers,
        })
        return created?.slug ?? null
      } catch (error) {
        // Only a taken address is worth another try.
        if (!slugTaken(error)) throw error
      }
    }
    return null
  })
  return Response.json({ slug })
}

/**
 * GET /api/public/workspace/:slug → name, logo and *current* slug (a renamed
 * space's old slug answers with the new one), for branded logins and redirects.
 */
export async function publicWorkspace(request: Request) {
  const slug = safeDecode(new URL(request.url).pathname.split("/").pop() ?? "")
  const space = slug ? await findSpace(slug) : null
  return space
    ? Response.json({ name: space.name, slug: space.slug, logo: space.logo })
    : Response.json({ error: "Not found" }, { status: 404 })
}

/** GET /api/admin/stats → numbers for the Studio overview. */
export async function adminStats(request: Request) {
  const admin = await requireApiAdmin(request)
  if (admin instanceof Response) return admin
  const since = (days: number) => new Date(Date.now() - days * 864e5)
  const d = db()
  const [[users], [users7], [users30], [workspaces], [guests], [paid], recent] =
    await Promise.all([
      d.select({ n: count() }).from(user),
      d
        .select({ n: count() })
        .from(user)
        .where(gte(user.createdAt, since(7))),
      d
        .select({ n: count() })
        .from(user)
        .where(gte(user.createdAt, since(30))),
      d.select({ n: count() }).from(organization),
      d.select({ n: count() }).from(member).where(isGuest),
      d
        .select({ n: count() })
        .from(subscription)
        .where(sql`${subscription.status} in ('active', 'trialing')`),
      d
        .select({
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          emailVerified: user.emailVerified,
        })
        .from(user)
        .orderBy(desc(user.createdAt))
        .limit(8),
    ])
  // Each module's own numbers (its front door's studioStats).
  const modules = (
    await Promise.all(
      Object.entries(moduleServers).map(
        async ([id, server]) =>
          (await server.studioStats?.().catch((error: unknown) => {
            console.error(`[studio] ${id} studioStats failed`, error)
            return []
          })) ?? []
      )
    )
  ).flat()
  return Response.json({
    modules,
    users: users!.n,
    newUsers7d: users7!.n,
    newUsers30d: users30!.n,
    workspaces: workspaces!.n,
    guests: guests!.n,
    paidWorkspaces: paid!.n,
    recent,
  })
}

/** Most tenants one Studio list shows; search narrows it (?q=). */
const TENANT_LIST_LIMIT = 200

/**
 * GET /api/admin/workspaces?q= → tenants (newest first, at most 200) with
 * team and guest counts, owner, plan and payment status.
 */
export async function adminWorkspaces(request: Request) {
  const admin = await requireApiAdmin(request)
  if (admin instanceof Response) return admin
  const q = new URL(request.url).searchParams.get("q")?.trim()
  // Typed % and _ are literal characters, not wildcards.
  const like = q ? `%${q.replace(/[%_\\]/g, "\\$&")}%` : ""
  const rows = await db()
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      createdAt: organization.createdAt,
      subscriptionPlan: sql<string | null>`max(${subscription.plan})`,
      subscriptionStatus: sql<string | null>`max(${subscription.status})`,
      team: sql<number>`count(*) filter (where not ${isGuest})`.mapWith(Number),
      guests: sql<number>`count(*) filter (where ${isGuest})`.mapWith(Number),
      owner: sql<
        string | null
      >`max(case when ${member.role} = 'owner' then ${user.email} end)`,
    })
    .from(organization)
    .leftJoin(member, eq(member.organizationId, organization.id))
    .leftJoin(user, and(eq(user.id, member.userId)))
    .leftJoin(subscription, eq(subscription.spaceId, organization.id))
    .where(
      q
        ? or(ilike(organization.name, like), ilike(organization.slug, like))
        : undefined
    )
    .groupBy(organization.id)
    .orderBy(desc(organization.createdAt))
    .limit(TENANT_LIST_LIMIT)
  return Response.json(
    rows.map(({ subscriptionPlan, subscriptionStatus, ...t }) => ({
      ...t,
      plan: effectivePlan(
        subscriptionPlan && subscriptionStatus
          ? { plan: subscriptionPlan, status: subscriptionStatus }
          : null,
        config.billing.freePlan
      ),
      status: subscriptionStatus,
    }))
  )
}
