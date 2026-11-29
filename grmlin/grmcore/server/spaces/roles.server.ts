// ============================================================
// Roles & permissions on the server (what's allowed)
// ============================================================
// The same rules as the browser (grmcore/roles.ts), read from grmlin.config.ts.
// Also turns them into Better Auth access control, so its own endpoints
// (invite, change role, remove member, update/delete space) follow them too.
// ============================================================
import { createAccessControl } from "better-auth/plugins/access"
import { defaultStatements } from "better-auth/plugins/organization/access"

import * as r from "~grmcore/roles"
import config from "~grmcore/current"

export const roles = config.roles ?? r.DEFAULT_ROLES

export const roleCan = (role: string | undefined, permission: string) =>
  r.can(roles, role, permission)
export const isTeamRole = (role: string | undefined) => r.isTeam(roles, role)
/** Every permission of `inner` is also one of `outer`'s. */
export const roleWithin = (inner: string, outer: string | undefined) =>
  r.roleWithin(roles, inner, outer)
export const GUEST_ROLE = r.guestRole(roles)
/** Roles with portal: true (outside people). */
export const PORTAL_ROLES = Object.keys(roles).filter(
  (role) => roles[role]!.portal
)

// Better Auth's own actions ← our permissions.
const betterAuthActions: Record<string, Record<string, string>> = {
  organization: { update: "space:update", delete: "space:delete" },
  member: {
    create: "member:invite",
    update: "member:update",
    delete: "member:remove",
  },
  invitation: { create: "member:invite", cancel: "member:invite" },
  team: {
    create: "space:update",
    update: "space:update",
    delete: "space:update",
  },
  ac: {
    create: "space:update",
    read: "space:update",
    update: "space:update",
    delete: "space:update",
  },
}

export const ac = createAccessControl(defaultStatements)

/** grmlin.config.ts → roles, as Better Auth roles. */
export const betterAuthRoles = Object.fromEntries(
  Object.keys(roles).map((role) => [
    role,
    ac.newRole(
      Object.fromEntries(
        Object.entries(betterAuthActions).map(([resource, actions]) => [
          resource,
          Object.entries(actions)
            .filter(([, permission]) => roleCan(role, permission))
            .map(([action]) => action),
        ])
      ) as never
    ),
  ])
)
