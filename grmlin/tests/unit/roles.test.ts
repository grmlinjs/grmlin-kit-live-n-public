import { describe, expect, it } from "vitest"

import {
  adminTwoFactorGate,
  roleWithin,
  can,
  DEFAULT_ROLES,
  declaredPermissions,
  guestRole,
  isTeam,
  teamRoles,
  validateRoles,
} from "~grmcore/roles"
import config from "~grmcore/current"
import { scanModules } from "~grmcore/modules/scan"

const roles = {
  owner: { label: "Owner", can: "*" as const },
  admin: { label: "Admin", can: ["member:*", "site:publish"] },
  member: { label: "Member", can: ["site:update"] },
  client: { label: "Client", portal: true },
}

describe("can", () => {
  it("follows *, resource:* and exact grants", () => {
    expect(can(roles, "owner", "anything:at-all")).toBe(true)
    expect(can(roles, "admin", "member:remove")).toBe(true)
    expect(can(roles, "admin", "site:publish")).toBe(true)
    expect(can(roles, "admin", "site:delete")).toBe(false)
    expect(can(roles, "member", "site:update")).toBe(true)
    expect(can(roles, "member", "member:invite")).toBe(false)
  })

  it("gives portal, unknown and missing roles nothing", () => {
    expect(can(roles, "client", "site:update")).toBe(false)
    expect(can(roles, "ghost", "site:update")).toBe(false)
    expect(can(roles, undefined, "site:update")).toBe(false)
  })

  it("doesn't treat a prefix as a resource wildcard", () => {
    expect(can({ a: { label: "A", can: ["site:*"] } }, "a", "sites:x")).toBe(
      false
    )
  })
})

describe("team and guests", () => {
  it("splits roles by portal", () => {
    expect(isTeam(roles, "member")).toBe(true)
    expect(isTeam(roles, "client")).toBe(false)
    expect(isTeam(roles, "ghost")).toBe(false)
    expect(teamRoles(roles)).toEqual(["owner", "admin", "member"])
    expect(guestRole(roles)).toBe("client")
  })
})

describe("validateRoles", () => {
  it("accepts the defaults and this project's config", () => {
    expect(validateRoles(DEFAULT_ROLES, declaredPermissions([]))).toEqual([])
    // Every module folder's declared permissions, as the build sees them.
    expect(
      validateRoles(
        config.roles ?? DEFAULT_ROLES,
        declaredPermissions(scanModules(process.cwd()))
      )
    ).toEqual([])
  })

  it("requires an all-powerful owner", () => {
    const problems = validateRoles(
      { owner: { label: "O", can: ["member:*"] } },
      declaredPermissions([])
    )
    expect(problems.join()).toMatch(/owner must have can: "\*"/)
  })
})

describe("adminTwoFactorGate", () => {
  const admin = { role: "admin", twoFactorEnabled: false }
  const on = { ...admin, twoFactorEnabled: true }
  const fresh = { twoFactorVerified: false }
  const passed = { twoFactorVerified: true }
  it("asks platform admins without 2FA to set it up", () => {
    expect(adminTwoFactorGate(true, true, admin, fresh)).toBe("setup")
  })
  it("asks for a code when this session never passed one (GitHub/Google)", () => {
    expect(adminTwoFactorGate(true, true, on, fresh)).toBe("verify")
    expect(adminTwoFactorGate(true, true, on, passed)).toBe(null)
  })
  it("never applies in dev, when switched off, or to other users", () => {
    expect(adminTwoFactorGate(true, false, admin, fresh)).toBe(null)
    expect(adminTwoFactorGate(false, true, admin, fresh)).toBe(null)
    expect(adminTwoFactorGate(true, true, { role: "user" }, fresh)).toBe(null)
  })
})

describe("roleWithin", () => {
  const roles = {
    owner: { label: "O", can: "*" as const },
    admin: { label: "A", can: ["site:*", "member:invite"] },
    member: { label: "M", can: ["site:update"] },
    guest: { label: "G", portal: true },
  }
  it("is true only when the outer role has every right of the inner one", () => {
    expect(roleWithin(roles, "member", "admin")).toBe(true)
    expect(roleWithin(roles, "admin", "member")).toBe(false)
    expect(roleWithin(roles, "admin", "owner")).toBe(true)
    expect(roleWithin(roles, "owner", "admin")).toBe(false)
    expect(roleWithin(roles, "guest", "member")).toBe(true)
    expect(roleWithin(roles, "member", undefined)).toBe(false)
  })
})
