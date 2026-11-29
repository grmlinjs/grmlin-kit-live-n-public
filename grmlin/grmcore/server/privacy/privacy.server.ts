// ============================================================
// Your data: download it, or delete your account (GDPR articles 15, 17, 20)
// ============================================================
// Three questions, one place:
//   exportAccount(userId)   → everything we hold about a person, as JSON
//   deletionPlan(userId)    → what deleting them would do, and what stops it
//   assertDeletable(userId) → throws when something must be done first
//   eraseAccount(userId)    → do it (Better Auth calls this before the user row goes)
//
// Modules answer for their own tables through their server front door
// (exportUser, eraseUser, eraseSpace: grmcore/modules/api.ts → ModuleServer).
//
// A space you're the only member of is deleted with you. A space other people
// still use stays; if you're its only owner, hand it over first. A space that
// still pays for a plan can't be deleted: cancel the plan first, or the
// provider keeps charging a space that no longer exists.
// ============================================================
import { and, count, desc, eq, inArray, ne } from "drizzle-orm"

import { ENDED_STATUSES } from "~/features/billing/billing-plans"
import { moduleServers } from "~/modules/registry.server.generated"
import grmlinConfig from "~grmcore/current"
import { audit } from "~grmcore/server/audit/audit.server"
import { db, schema } from "~neon/db.server"

const { member, organization, subscription } = schema

export type SpaceSummary = { id: string; name: string; slug: string }

export type DeletionPlan = {
  /** Spaces only you are in: they are deleted with your account. */
  spacesDeleted: SpaceSummary[]
  /** Spaces that stay: your membership ends. */
  spacesLeft: SpaceSummary[]
  /** Reasons it can't happen yet, in plain words. Empty = ready. */
  blockers: {
    space: SpaceSummary
    problem: string
    fix: string
    /** The space page where it's fixed: /space/<slug>/<page>. */
    page: "billing" | "team"
  }[]
}

/** A subscription that still bills: not ended, and not set to end. */
const stillBills = (s: { status: string; cancelAtPeriodEnd: boolean }) =>
  !ENDED_STATUSES.has(s.status) && !s.cancelAtPeriodEnd

/** What deleting this account would do, and what has to happen first. */
export async function deletionPlan(userId: string): Promise<DeletionPlan> {
  const mine = await db()
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      role: member.role,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(eq(member.userId, userId))
  const plan: DeletionPlan = { spacesDeleted: [], spacesLeft: [], blockers: [] }
  if (!mine.length) return plan
  const ids = mine.map((m) => m.id)
  // Everyone else in those spaces, per space: how many, and how many owners.
  const others = await db()
    .select({ spaceId: member.organizationId, role: member.role, n: count() })
    .from(member)
    .where(and(inArray(member.organizationId, ids), ne(member.userId, userId)))
    .groupBy(member.organizationId, member.role)
  const subs = await db()
    .select({
      spaceId: subscription.spaceId,
      status: subscription.status,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    })
    .from(subscription)
    .where(inArray(subscription.spaceId, ids))
  for (const m of mine) {
    const space = { id: m.id, name: m.name, slug: m.slug }
    const rest = others.filter((o) => o.spaceId === m.id)
    const people = rest.reduce((n, o) => n + o.n, 0)
    const owners = rest
      .filter((o) => o.role === "owner")
      .reduce((n, o) => n + o.n, 0)
    if (!people) {
      plan.spacesDeleted.push(space)
      const sub = subs.find((s) => s.spaceId === m.id)
      if (sub && stillBills(sub))
        plan.blockers.push({
          space,
          problem: `${m.name} still pays for a plan.`,
          fix: "Cancel the plan on its Billing page first. The space can go once the plan is set to end.",
          page: "billing",
        })
      continue
    }
    plan.spacesLeft.push(space)
    if (m.role === "owner" && !owners)
      plan.blockers.push({
        space,
        problem: `You're the only owner of ${m.name}, and other people still use it.`,
        fix: "Make someone else an owner on its Team page, or remove the other members.",
        page: "team",
      })
  }
  return plan
}

/** Thrown by eraseAccount when deletionPlan has blockers. */
export class DeletionBlockedError extends Error {
  constructor(public plan: DeletionPlan) {
    super(plan.blockers.map((b) => `${b.problem} ${b.fix}`).join(" "))
  }
}

/**
 * Delete a space and everything in it: rows cascade from organization, and
 * each module's eraseSpace cleans what lives outside the database (files).
 */
export async function eraseSpace(spaceId: string) {
  await db().delete(organization).where(eq(organization.id, spaceId))
  await spaceErased(spaceId)
}

/** After a space's rows are gone: modules clean up the rest. Never throws. */
export async function spaceErased(spaceId: string) {
  for (const [id, mod] of Object.entries(moduleServers)) {
    if (!mod.eraseSpace) continue
    try {
      await mod.eraseSpace(spaceId)
    } catch (error) {
      // A file left in the bucket is not worth failing the deletion for.
      console.error(`[privacy] ${id}.eraseSpace(${spaceId})`, error)
    }
  }
}

/**
 * Throws DeletionBlockedError when the account can't go yet. Call it before
 * anything is deleted: Better Auth removes sessions and sign-in methods
 * before the user row, so a "no" after that would lock the person out.
 */
export async function assertDeletable(userId: string) {
  const plan = await deletionPlan(userId)
  if (plan.blockers.length) throw new DeletionBlockedError(plan)
}

/**
 * Everything that has to go with the user row: runs right before it
 * (databaseHooks.user.delete), after assertDeletable said yes.
 */
export async function eraseAccount(userId: string) {
  const plan = await deletionPlan(userId)
  for (const [, mod] of Object.entries(moduleServers))
    if (mod.eraseUser) await mod.eraseUser(userId)
  for (const space of plan.spacesDeleted) await eraseSpace(space.id)
  // The person is gone, the fact that they asked stays (no name or email).
  await audit({
    action: "account.delete",
    target: userId,
    details: {
      spacesDeleted: plan.spacesDeleted.map((s) => s.slug),
      spacesLeft: plan.spacesLeft.map((s) => s.slug),
    },
  })
  // The user row itself goes next (Better Auth); sessions, sign-in methods,
  // two-factor and memberships cascade from it.
  return plan
}

/** Everything we hold about one person, for "Download my data". */
export async function exportAccount(userId: string) {
  const d = db()
  const [person] = await d
    .select({
      id: schema.user.id,
      name: schema.user.name,
      email: schema.user.email,
      emailVerified: schema.user.emailVerified,
      image: schema.user.image,
      twoFactorEnabled: schema.user.twoFactorEnabled,
      createdAt: schema.user.createdAt,
      updatedAt: schema.user.updatedAt,
    })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1)
  if (!person) return null
  const signInMethods = await d
    .select({
      provider: schema.account.providerId,
      createdAt: schema.account.createdAt,
    })
    .from(schema.account)
    .where(eq(schema.account.userId, userId))
  const sessions = await d
    .select({
      createdAt: schema.session.createdAt,
      expiresAt: schema.session.expiresAt,
      ipAddress: schema.session.ipAddress,
      userAgent: schema.session.userAgent,
    })
    .from(schema.session)
    .where(eq(schema.session.userId, userId))
  const spaces = await d
    .select({
      name: organization.name,
      slug: organization.slug,
      role: member.role,
      joinedAt: member.createdAt,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(eq(member.userId, userId))
  const invitations = await d
    .select({
      space: organization.name,
      role: schema.invitation.role,
      status: schema.invitation.status,
      expiresAt: schema.invitation.expiresAt,
    })
    .from(schema.invitation)
    .innerJoin(
      organization,
      eq(schema.invitation.organizationId, organization.id)
    )
    .where(eq(schema.invitation.email, person.email))
  const activity = await d
    .select({
      at: schema.auditLog.at,
      action: schema.auditLog.action,
      target: schema.auditLog.target,
      ip: schema.auditLog.ip,
    })
    .from(schema.auditLog)
    .where(eq(schema.auditLog.actorId, userId))
    .orderBy(desc(schema.auditLog.at))
  const modules: Record<string, unknown> = {}
  for (const [id, mod] of Object.entries(moduleServers))
    if (mod.exportUser) modules[id] = await mod.exportUser(userId)
  return {
    about: `Everything ${grmlinConfig.name} holds about you, as of the date below.`,
    exportedAt: new Date().toISOString(),
    account: person,
    signInMethods,
    sessions,
    spaces,
    invitations,
    activity,
    modules,
  }
}
