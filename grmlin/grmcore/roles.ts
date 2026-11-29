// ============================================================
// Space roles: defined in grmlin.config.ts → roles, checked everywhere
// ============================================================
//   roles: {
//     owner:  { label: "Owner",  can: "*" },
//     admin:  { label: "Admin",  can: ["space:update", "member:*", "billing:*", "site:*"] },
//     member: { label: "Member", can: ["site:create", "site:update"] },
//     guest:  { label: "Guest",  portal: true },
//   }
//
// A permission is "<resource>:<action>". Core declares the ones below;
// modules declare theirs in module.ts → permissions. A grant can be "*"
// (everything), "site:*" (every action on a resource) or "site:publish".
//
// The same `can()` runs in the browser (what to show) and on the server
// (what's allowed): useSpace().can("site:publish"), spaceHandler({ can: … }).
//
// Two rules core keeps for you: "owner" always exists and a space always
// has one (the last owner can't leave or be demoted), and roles with
// `portal: true` are outside people who only see /portal/<slug>.
// ============================================================

export type RoleDef = {
  /** Shown in the UI, e.g. "Client" instead of "Guest". */
  label: string
  /** One line for the role picker. */
  description?: string
  /** Permissions this role has: "*", or a list like ["site:*", "member:invite"]. */
  can?: "*" | string[]
  /** Outside people (clients, customers, players): /portal only, not the team. */
  portal?: boolean
}

export type GrmlinRoles = Record<string, RoleDef>

/** Who creates a space and can never be left without. */
export const OWNER = "owner"

/** Permissions core checks. Modules add their own (module.ts → permissions). */
export const CORE_PERMISSIONS: Record<string, readonly string[]> = {
  space: ["update", "delete"],
  member: ["invite", "update", "remove"],
  billing: ["manage"],
  apikey: ["manage"],
}

/** Used when grmlin.config.ts has no `roles` (core permissions only: no module's). */
export const DEFAULT_ROLES: GrmlinRoles = {
  owner: {
    label: "Owner",
    description: "Everything, including billing and deleting the space.",
    can: "*",
  },
  admin: {
    label: "Admin",
    description: "Manages the space, its people and billing.",
    can: ["space:update", "member:*", "billing:*"],
  },
  member: {
    label: "Member",
    description: "Works in the space.",
    can: [],
  },
  guest: {
    label: "Guest",
    description: "Someone outside the team. Sees only the portal.",
    portal: true,
  },
}

/** Does `role` have `permission` ("site:publish")? Unknown roles have nothing. */
export function can(
  roles: GrmlinRoles,
  role: string | undefined,
  permission: string
): boolean {
  const grants = role ? roles[role]?.can : undefined
  if (!grants) return false
  if (grants === "*") return true
  const [resource] = permission.split(":")
  return grants.some((g) => g === permission || g === `${resource}:*`)
}

/**
 * Does `outer` have every permission `inner` has? An API key can't be
 * given more than its creator's own rights.
 */
export function roleWithin(
  roles: GrmlinRoles,
  inner: string,
  outer: string | undefined
): boolean {
  const grants = roles[inner]?.can
  if (!grants) return true
  if (grants === "*") return roles[outer ?? ""]?.can === "*"
  return grants.every((g) => can(roles, outer, g))
}

/** Part of the team (not a portal guest). */
export const isTeam = (roles: GrmlinRoles, role: string | undefined) =>
  Boolean(role && roles[role] && !roles[role].portal)

/** The role outside people are invited as (the first `portal: true` role). */
export const guestRole = (roles: GrmlinRoles) =>
  Object.keys(roles).find((r) => roles[r]!.portal)

/** Team roles, in config order (for role pickers). */
export const teamRoles = (roles: GrmlinRoles) =>
  Object.keys(roles).filter((r) => !roles[r]!.portal)

export const roleLabel = (roles: GrmlinRoles, role: string) =>
  roles[role]?.label ?? role

/**
 * Problems with the roles config, as sentences. `declared` maps each resource
 * to its actions: core's plus every module's, on or off (so switching a
 * module off doesn't force you to edit roles).
 */
export function validateRoles(
  roles: GrmlinRoles,
  declared: Record<string, readonly string[]>
): string[] {
  const problems: string[] = []
  if (!roles[OWNER])
    problems.push(
      `grmlin.config.ts → roles needs an "owner" role: whoever creates a space is its owner.`
    )
  else if (roles[OWNER].can !== "*")
    problems.push(`grmlin.config.ts → roles.owner must have can: "*".`)
  if (roles[OWNER]?.portal)
    problems.push(`grmlin.config.ts → roles.owner can't be a portal role.`)
  for (const [name, def] of Object.entries(roles)) {
    if (!/^[a-z][a-z0-9_-]*$/.test(name))
      problems.push(
        `grmlin.config.ts → roles.${name}: use lowercase letters, digits, - and _.`
      )
    if (!Array.isArray(def.can)) continue
    for (const grant of def.can) {
      const [resource, action, extra] = grant.split(":")
      const actions = resource ? declared[resource] : undefined
      if (!actions || !action || extra !== undefined)
        problems.push(
          `grmlin.config.ts → roles.${name} grants "${grant}", but no module declares "${resource}" (module.ts → permissions). Known: ${Object.keys(declared).sort().join(", ")}.`
        )
      else if (action !== "*" && !actions.includes(action))
        problems.push(
          `grmlin.config.ts → roles.${name} grants "${grant}", but "${resource}" only has: ${actions.join(", ")}.`
        )
    }
  }
  return problems
}

/** Core's permissions plus the modules' (resource → actions). */
export function declaredPermissions(
  modules: { permissions?: Record<string, readonly string[]> }[]
): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const source of [
    CORE_PERMISSIONS,
    ...modules.map((m) => m.permissions ?? {}),
  ])
    for (const [resource, actions] of Object.entries(source))
      out[resource] = [...new Set([...(out[resource] ?? []), ...actions])]
  return out
}

/** Platform role (user.role) for the SaaS owner and devs: Studio, all spaces. */
export const PLATFORM_ADMIN = "admin"

/**
 * What stands between a platform admin and Studio, two-factor-wise
 * (grmlin.config.ts → studio.requireTwoFactor, production only):
 *   "setup"  → two-factor sign-in isn't on yet (Account → Security)
 *   "verify" → it's on, but this session never passed a code (signed in with
 *              GitHub/Google, which skip the code step): enter one now
 *   null     → nothing, go ahead
 */
export type TwoFactorGate = "setup" | "verify" | null

export function adminTwoFactorGate(
  required: boolean,
  production: boolean,
  user: { role?: string | null; twoFactorEnabled?: boolean | null },
  session: { twoFactorVerified?: boolean | null }
): TwoFactorGate {
  if (!required || !production || user.role !== PLATFORM_ADMIN) return null
  if (!user.twoFactorEnabled) return "setup"
  return session.twoFactorVerified ? null : "verify"
}

/** Where the browser goes for each gate (and the API's error for it). */
export const TWO_FACTOR_GATE = {
  setup: {
    code: "TWO_FACTOR_REQUIRED",
    message: "Turn on two-factor sign-in (Account → Security) to use Studio.",
  },
  verify: {
    code: "TWO_FACTOR_VERIFY",
    message: "Enter your two-factor code to use Studio.",
  },
} as const
