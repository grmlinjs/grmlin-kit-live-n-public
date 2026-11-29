// ============================================================
// Demo data: a believable workspace to look at (bun run grm:db:seed)
// ============================================================
// The story: **Grmlin Inc** is a small company making a product called
// **Whatever**. "Whatever" is the placeholder for *your* product: wherever you
// see it, your own thing goes there.
//
//   Grmlin Inc (slug grmlin), on Pro
//     team    Ada Owner (owner, the dev login) · Kofi Mensah, Hana Sato (admins)
//             · Lena Ortiz, Diego Ramos, Grace Liu, Omar Haddad (members)
//     guests  Cal Client (the dev guest login) · Victor Hale · four more
//     invites three pending (new.hire@example.com and two more)
//   + eighteen other tenants on every plan and payment state, so Studio
//     has lists to scroll and numbers to show.
//   + an audit history (admin actions, people changes, API keys).
//   + each enabled module's own demo rows: its front door exports seedDemo()
//     (sites: twelve for Grmlin Inc, two drafts; support: nine tickets).
//
// Safe to run again: everything is matched by email/slug/id and updated in
// place. Every account's password is the dev password. Images live in
// public/seed/ (copies of the template's images, resized to WebP): replace or
// delete that folder along with this file when you start your own product.
// ============================================================

import { and, eq } from "drizzle-orm"

import { moduleServers } from "~/modules/registry.server.generated"
import { db, schema } from "~neon/db.server"
import { env } from "~grmcore/server/env.server"

import {
  devLogin,
  ensureMember,
  ensureUser,
  ensureWorkspace,
  personas,
  WORKSPACE,
  assertNotProductionDatabase,
} from "./seed.server"

const daysAgo = (n: number) => new Date(Date.now() - n * 864e5)
const inDays = (n: number) => new Date(Date.now() + n * 864e5)

type Person = {
  name: string
  email: string
  image?: string
  /** Joined this many days ago (spreads the Studio sign-up stats). */
  joined: number
}

const people = {
  kofi: {
    name: "Kofi Mensah",
    email: "kofi@grmlin.example",
    image: "/seed/people/kofi.webp",
    joined: 52,
  },
  lena: {
    name: "Lena Ortiz",
    email: "lena@grmlin.example",
    image: "/seed/people/lena.webp",
    joined: 38,
  },
  victor: {
    name: "Victor Hale",
    email: "victor@halepartners.example",
    image: "/seed/people/victor.webp",
    joined: 20,
  },
  priya: { name: "Priya Shah", email: "priya@bluebird.example", joined: 45 },
  mateo: { name: "Mateo Silva", email: "mateo@bluebird.example", joined: 9 },
  jonas: { name: "Jonas Berg", email: "jonas@northwind.example", joined: 58 },
  noah: { name: "Noah Kim", email: "noah@northwind.example", joined: 31 },
  amara: {
    name: "Amara Okafor",
    email: "amara@pixelforge.example",
    joined: 12,
  },
  emma: { name: "Emma Novak", email: "emma@pixelforge.example", joined: 6 },
  liam: { name: "Liam Carter", email: "liam@atlasfit.example", joined: 27 },
  sofia: { name: "Sofia Rossi", email: "sofia@studiorossi.example", joined: 3 },
  // Grmlin Inc's wider team and its guests.
  hana: { name: "Hana Sato", email: "hana@grmlin.example", joined: 47 },
  diego: { name: "Diego Ramos", email: "diego@grmlin.example", joined: 33 },
  grace: { name: "Grace Liu", email: "grace@grmlin.example", joined: 24 },
  omar: { name: "Omar Haddad", email: "omar@grmlin.example", joined: 8 },
  ines: { name: "Inès Moreau", email: "ines@moreaulegal.example", joined: 29 },
  ruth: { name: "Ruth Adler", email: "ruth@adlerco.example", joined: 18 },
  ben: { name: "Ben Turner", email: "ben@turnerbuild.example", joined: 11 },
  chloe: { name: "Chloé Martin", email: "chloe@martinarch.example", joined: 4 },
  // The other tenants' people.
  yuki: { name: "Yuki Tanaka", email: "yuki@kumodesign.example", joined: 55 },
  ravi: { name: "Ravi Patel", email: "ravi@kumodesign.example", joined: 40 },
  sara: {
    name: "Sara Lindqvist",
    email: "sara@fjordcoffee.example",
    joined: 50,
  },
  elias: { name: "Elias Berg", email: "elias@fjordcoffee.example", joined: 22 },
  zara: { name: "Zara Ahmed", email: "zara@brightpath.example", joined: 44 },
  tom: { name: "Tom Becker", email: "tom@brightpath.example", joined: 15 },
  lucia: {
    name: "Lucía Fernández",
    email: "lucia@solarisenergy.example",
    joined: 36,
  },
  kai: { name: "Kai Müller", email: "kai@solarisenergy.example", joined: 13 },
  nina: { name: "Nina Petrov", email: "nina@petrovdental.example", joined: 30 },
  sam: { name: "Sam O'Brien", email: "sam@greenleaf.example", joined: 26 },
  mia: { name: "Mia Jensen", email: "mia@greenleaf.example", joined: 7 },
  leo: { name: "Leo Rossi", email: "leo@harbourlogistics.example", joined: 42 },
  ava: {
    name: "Ava Thompson",
    email: "ava@harbourlogistics.example",
    joined: 19,
  },
  david: { name: "David Cohen", email: "david@cohenlaw.example", joined: 34 },
  fatima: {
    name: "Fatima Zahra",
    email: "fatima@atlasmedia.example",
    joined: 21,
  },
  oliver: {
    name: "Oliver Wright",
    email: "oliver@wrightcycles.example",
    joined: 10,
  },
  isla: { name: "Isla Murray", email: "isla@murraystudio.example", joined: 5 },
  hugo: { name: "Hugo Lambert", email: "hugo@lambertwines.example", joined: 2 },
  aiko: { name: "Aiko Mori", email: "aiko@morifoods.example", joined: 1 },
} satisfies Record<string, Person>
type Key = keyof typeof people

type Tenant = {
  name: string
  slug: string
  members: [Key, "owner" | "admin" | "member" | "guest"][]
  plan?: { id: string; interval: "monthly" | "yearly"; status: string }
}

/** Other customers of your SaaS: different plans and payment states. */
const tenants: Tenant[] = [
  {
    name: "Bluebird Bakery",
    slug: "bluebird",
    members: [
      ["priya", "owner"],
      ["mateo", "guest"],
    ],
  },
  {
    name: "Northwind Studio",
    slug: "northwind",
    members: [
      ["jonas", "owner"],
      ["noah", "member"],
    ],
    plan: { id: "business", interval: "yearly", status: "active" },
  },
  {
    name: "Pixel Forge",
    slug: "pixel-forge",
    members: [
      ["amara", "owner"],
      ["emma", "admin"],
    ],
    plan: { id: "pro", interval: "monthly", status: "trialing" },
  },
  {
    name: "Atlas Fitness",
    slug: "atlas-fitness",
    members: [["liam", "owner"]],
    plan: { id: "pro", interval: "monthly", status: "past_due" },
  },
  { name: "Studio Rossi", slug: "studio-rossi", members: [["sofia", "owner"]] },
  {
    name: "Kumo Design",
    slug: "kumo-design",
    members: [
      ["yuki", "owner"],
      ["ravi", "admin"],
    ],
    plan: { id: "business", interval: "monthly", status: "active" },
  },
  {
    name: "Fjord Coffee",
    slug: "fjord-coffee",
    members: [
      ["sara", "owner"],
      ["elias", "member"],
    ],
    plan: { id: "pro", interval: "yearly", status: "active" },
  },
  {
    name: "Brightpath Tutoring",
    slug: "brightpath",
    members: [
      ["zara", "owner"],
      ["tom", "member"],
    ],
    plan: { id: "pro", interval: "monthly", status: "active" },
  },
  {
    name: "Solaris Energy",
    slug: "solaris-energy",
    members: [
      ["lucia", "owner"],
      ["kai", "admin"],
    ],
    plan: { id: "business", interval: "yearly", status: "active" },
  },
  {
    name: "Petrov Dental",
    slug: "petrov-dental",
    members: [["nina", "owner"]],
    plan: { id: "pro", interval: "monthly", status: "canceled" },
  },
  {
    name: "Greenleaf Landscaping",
    slug: "greenleaf",
    members: [
      ["sam", "owner"],
      ["mia", "member"],
    ],
    plan: { id: "pro", interval: "monthly", status: "trialing" },
  },
  {
    name: "Harbour Logistics",
    slug: "harbour-logistics",
    members: [
      ["leo", "owner"],
      ["ava", "admin"],
    ],
    plan: { id: "business", interval: "monthly", status: "past_due" },
  },
  {
    name: "Cohen & Partners",
    slug: "cohen-partners",
    members: [["david", "owner"]],
    plan: { id: "pro", interval: "yearly", status: "unpaid" },
  },
  {
    name: "Atlas Media",
    slug: "atlas-media",
    members: [["fatima", "owner"]],
  },
  {
    name: "Wright Cycles",
    slug: "wright-cycles",
    members: [["oliver", "owner"]],
    plan: { id: "pro", interval: "monthly", status: "active" },
  },
  {
    name: "Murray Studio",
    slug: "murray-studio",
    members: [["isla", "owner"]],
  },
  {
    name: "Lambert Wines",
    slug: "lambert-wines",
    members: [["hugo", "owner"]],
  },
  { name: "Mori Foods", slug: "mori-foods", members: [["aiko", "owner"]] },
]

/** Grmlin Inc's people beyond the three dev logins. */
const GRMLIN_PEOPLE: [Key, "admin" | "member" | "guest"][] = [
  ["kofi", "admin"],
  ["hana", "admin"],
  ["lena", "member"],
  ["diego", "member"],
  ["grace", "member"],
  ["omar", "member"],
  ["victor", "guest"],
  ["ines", "guest"],
  ["ruth", "guest"],
  ["ben", "guest"],
  ["chloe", "guest"],
]

/** Pending invitations on Grmlin Inc's Team page. */
const INVITES = [
  {
    id: "seed_invite_new_hire",
    email: "new.hire@example.com",
    role: "member",
    days: 7,
  },
  {
    id: "seed_invite_designer",
    email: "designer@example.com",
    role: "member",
    days: 5,
  },
  {
    id: "seed_invite_accountant",
    email: "accountant@example.com",
    role: "guest",
    days: 2,
  },
]

async function person(p: Person) {
  const id = await ensureUser({ ...p, role: "user" })
  // Keep name/picture/join date current on re-runs.
  await db()
    .update(schema.user)
    .set({
      name: p.name,
      image: p.image ?? null,
      createdAt: daysAgo(p.joined),
      // Two-factor tried out on a demo person (e.g. by the e2e tests): off again.
      twoFactorEnabled: false,
    })
    .where(eq(schema.user.id, id))
  await db().delete(schema.twoFactor).where(eq(schema.twoFactor.userId, id))
  return id
}

async function subscribe(
  organizationId: string,
  plan: NonNullable<Tenant["plan"]>
) {
  await db()
    .insert(schema.subscription)
    .values({
      id: `seed_sub_${organizationId}`,
      spaceId: organizationId,
      provider: "polar",
      // No customerId: the "Manage billing" portal stays hidden for demo rows.
      subscriptionId: `seed_${organizationId}`,
      plan: plan.id,
      interval: plan.interval,
      status: plan.status,
      currentPeriodEnd: inDays(plan.interval === "yearly" ? 200 : 18),
    })
    .onConflictDoUpdate({
      target: schema.subscription.spaceId,
      set: { plan: plan.id, interval: plan.interval, status: plan.status },
    })
}

export async function seedDemo() {
  if (env().NODE_ENV === "production")
    throw new Error("The demo seed never runs in production.")
  assertNotProductionDatabase()
  const appUrl = env().APP_URL.replace(/\/$/, "")

  // The three dev logins (and Grmlin Inc itself).
  await devLogin("user")
  const d = db()
  const grmlin = await ensureWorkspace()
  await d
    .update(schema.organization)
    .set({ name: WORKSPACE.name, logo: WORKSPACE.logo })
    .where(eq(schema.organization.id, grmlin))
  const owner = await ensureUser(personas.user)
  await d
    .update(schema.user)
    .set({ image: "/seed/people/maya.webp", createdAt: daysAgo(60) })
    .where(eq(schema.user.id, owner))
  const guest = await ensureUser(personas.guest)
  await d
    .update(schema.user)
    .set({ image: "/seed/people/tom.webp", createdAt: daysAgo(14) })
    .where(eq(schema.user.id, guest))

  // Grmlin Inc's team and guests.
  const ids = {} as Record<Key, string>
  for (const [key, p] of Object.entries(people) as [Key, Person][])
    ids[key] = await person(p)
  for (const [key, role] of GRMLIN_PEOPLE)
    await ensureMember(grmlin, ids[key], role)
  await subscribe(grmlin, { id: "pro", interval: "monthly", status: "active" })

  // Pending invitations (show on the Team page).
  for (const inv of INVITES) {
    const [existing] = await d
      .select({ id: schema.invitation.id })
      .from(schema.invitation)
      .where(
        and(
          eq(schema.invitation.organizationId, grmlin),
          eq(schema.invitation.email, inv.email)
        )
      )
      .limit(1)
    if (!existing)
      await d.insert(schema.invitation).values({
        id: inv.id,
        organizationId: grmlin,
        email: inv.email,
        role: inv.role,
        status: "pending",
        expiresAt: inDays(inv.days),
        inviterId: owner,
      })
  }

  // Other tenants.
  const spaces: Record<string, string> = { grmlin }
  for (const t of tenants) {
    const org = await ensureWorkspace({ name: t.name, slug: t.slug })
    spaces[t.slug] = org
    for (const [key, role] of t.members) await ensureMember(org, ids[key], role)
    if (t.plan) await subscribe(org, t.plan)
  }

  // An audit history for Studio → Audit log.
  const admin = await ensureUser(personas.admin)
  const audit = await seedAudit({ admin, owner, ids, spaces })

  // Each enabled module adds its own demo rows (its front door's seedDemo).
  const modules: Record<string, unknown> = {}
  for (const [id, server] of Object.entries(moduleServers))
    if (server.seedDemo)
      modules[id] =
        (await server.seedDemo({ spaceId: grmlin, ownerId: owner, appUrl })) ??
        true

  return {
    workspaces: 1 + tenants.length,
    people: Object.keys(people).length + 3,
    invitations: INVITES.length,
    auditRows: audit,
    modules,
  }
}

/**
 * Believable audit rows over the last two months (fixed ids, so a re-run
 * updates them instead of adding more). Real actions add their own rows.
 */
async function seedAudit({
  admin,
  owner,
  ids,
  spaces,
}: {
  admin: string
  owner: string
  ids: Record<Key, string>
  spaces: Record<string, string>
}) {
  const ADMIN = { actorId: admin, actorEmail: personas.admin.email }
  const OWNER = { actorId: owner, actorEmail: personas.user.email }
  const by = (key: Key) => ({
    actorId: ids[key],
    actorEmail: people[key].email,
  })
  const rows: {
    days: number
    actor: { actorId: string; actorEmail: string }
    action: string
    space?: string
    target?: string
    details?: Record<string, unknown>
    asUser?: boolean
  }[] = [
    {
      days: 58,
      actor: by("jonas"),
      action: "space.update",
      space: "northwind",
      target: "Northwind Studio",
    },
    {
      days: 52,
      actor: OWNER,
      action: "member.invite",
      space: "grmlin",
      target: people.kofi.email,
      details: { role: "admin" },
    },
    { days: 52, actor: by("kofi"), action: "member.join", space: "grmlin" },
    {
      days: 47,
      actor: OWNER,
      action: "member.invite",
      space: "grmlin",
      target: people.hana.email,
      details: { role: "admin" },
    },
    {
      days: 45,
      actor: ADMIN,
      action: "admin.set-role",
      target: people.priya.email,
      details: { role: "user" },
    },
    {
      days: 40,
      actor: by("yuki"),
      action: "apikey.create",
      space: "kumo-design",
      target: "Zapier",
      details: { role: "member" },
    },
    {
      days: 38,
      actor: OWNER,
      action: "member.invite",
      space: "grmlin",
      target: people.lena.email,
      details: { role: "member" },
    },
    {
      days: 33,
      actor: by("hana"),
      action: "member.invite",
      space: "grmlin",
      target: people.diego.email,
      details: { role: "member" },
    },
    {
      days: 30,
      actor: ADMIN,
      action: "admin.impersonate",
      target: people.liam.email,
    },
    {
      days: 30,
      actor: by("liam"),
      action: "as-user.request",
      space: "atlas-fitness",
      target: "POST /api/spaces/atlas-fitness/billing/portal",
      asUser: true,
    },
    { days: 30, actor: ADMIN, action: "admin.stop-impersonating" },
    {
      days: 26,
      actor: by("kofi"),
      action: "member.role",
      space: "grmlin",
      target: people.lena.email,
      details: { role: "member" },
    },
    {
      days: 24,
      actor: by("hana"),
      action: "member.invite",
      space: "grmlin",
      target: people.grace.email,
      details: { role: "member" },
    },
    {
      days: 21,
      actor: ADMIN,
      action: "admin.ban",
      target: "spam@throwaway.example",
      details: { reason: "Sign-up spam" },
    },
    {
      days: 19,
      actor: by("leo"),
      action: "member.role",
      space: "harbour-logistics",
      target: people.ava.email,
      details: { role: "admin" },
    },
    {
      days: 16,
      actor: OWNER,
      action: "apikey.create",
      space: "grmlin",
      target: "Reporting script",
      details: { role: "admin" },
    },
    {
      days: 14,
      actor: by("david"),
      action: "member.remove",
      space: "cohen-partners",
      target: "intern@cohenlaw.example",
    },
    {
      days: 12,
      actor: ADMIN,
      action: "admin.revoke-sessions",
      target: people.nina.email,
    },
    {
      days: 10,
      actor: by("kofi"),
      action: "site.delete",
      space: "grmlin",
      target: "whatever-old",
    },
    {
      days: 8,
      actor: by("hana"),
      action: "member.invite",
      space: "grmlin",
      target: people.omar.email,
      details: { role: "member" },
    },
    {
      days: 6,
      actor: ADMIN,
      action: "admin.impersonate",
      target: people.lena.email,
    },
    {
      days: 6,
      actor: by("lena"),
      action: "as-user.request",
      space: "grmlin",
      target: "PATCH /api/spaces/grmlin/sites/seed_site_whatever",
      asUser: true,
    },
    { days: 6, actor: ADMIN, action: "admin.stop-impersonating" },
    {
      days: 5,
      actor: OWNER,
      action: "member.invite",
      space: "grmlin",
      target: "designer@example.com",
      details: { role: "member" },
    },
    {
      days: 4,
      actor: by("sara"),
      action: "space.update",
      space: "fjord-coffee",
      target: "Fjord Coffee",
    },
    {
      days: 3,
      actor: OWNER,
      action: "apikey.revoke",
      space: "grmlin",
      target: "Old import key",
    },
    {
      days: 2,
      actor: by("kofi"),
      action: "member.invite",
      space: "grmlin",
      target: "accountant@example.com",
      details: { role: "guest" },
    },
    {
      days: 1,
      actor: ADMIN,
      action: "admin.update-user",
      target: people.aiko.email,
      details: { name: people.aiko.name },
    },
    {
      days: 0.2,
      actor: by("ravi"),
      action: "apikey.request",
      space: "kumo-design",
      target: "POST /api/spaces/kumo-design/support",
    },
  ]
  await db()
    .insert(schema.auditLog)
    .values(
      rows.map((row, i) => ({
        id: `seed_audit_${String(i).padStart(2, "0")}`,
        at: daysAgo(row.days),
        ...row.actor,
        impersonatorId: row.asUser ? admin : null,
        spaceId: row.space ? (spaces[row.space] ?? null) : null,
        action: row.action,
        target: row.target ?? null,
        details: row.details ?? null,
        ip: "203.0.113.10",
      }))
    )
    .onConflictDoNothing()
  return rows.length
}
