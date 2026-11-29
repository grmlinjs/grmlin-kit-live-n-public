// ============================================================
// Roles & permissions in the browser (what to show)
// ============================================================
// Platform level (user.role, admin plugin):
//   "admin" → the SaaS owner/devs: Grmlin Studio, users, tenants, log in as
//   "user"  → everyone else
// Space level (member.role): defined in grmlin.config.ts → roles, checked
// with grmcore/roles.ts. On a space page, use useSpace().can("site:publish").
// The server checks the same rules (spaceHandler({ can })); this only hides.
// ============================================================

import { publicConfig } from "~/config/public"
import * as r from "~grmcore/roles"

export const roles = publicConfig.roles

/** Does this space role have the permission? */
export const roleCan = (role: string | undefined, permission: string) =>
  r.can(roles, role, permission)

/** Part of the team (uses /space). Portal roles (guests) use /portal instead. */
export const isTeamRole = (role: string | undefined) => r.isTeam(roles, role)

/** The role outside people are invited as, e.g. "guest". */
export const GUEST_ROLE = r.guestRole(roles)

/** Team roles in config order, for pickers. */
export const TEAM_ROLES = r.teamRoles(roles)

export const roleLabel = (role: string) => r.roleLabel(roles, role)

export { PLATFORM_ADMIN } from "~grmcore/roles"
