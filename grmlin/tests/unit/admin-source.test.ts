// Where a platform admin's role comes from (grmcore/server/auth/auth-admin-source.server.ts):
// ADMIN_EMAILS gives it and takes it away; a role made in Studio stays put.
import { describe, expect, it, vi } from "vitest"

vi.stubEnv("DATABASE_URL", "postgres://test@localhost/test")
vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32))
vi.stubEnv("ADMIN_EMAILS", "Ada@Example.com, bert@example.com")
vi.stubEnv("ROOT_ADMIN_EMAIL", "root@example.com")
vi.stubEnv("ROOT_ADMIN_PASSWORD", "a-long-enough-password")

const { adminChange, isAdminEmail } = await import(
  "~grmcore/server/auth/auth-admin-source.server"
)

const user = (role: string, adminSource: string | null, emailVerified = true) => ({
  role,
  adminSource,
  emailVerified,
})

describe("admin source", () => {
  it("reads ADMIN_EMAILS and the root admin, whatever the case", () => {
    expect(isAdminEmail("ada@example.com")).toBe(true)
    expect(isAdminEmail(" BERT@example.com")).toBe(true)
    expect(isAdminEmail("Root@Example.com")).toBe(true)
    expect(isAdminEmail("oscar@example.com")).toBe(false)
  })

  it("an email added to the list becomes an admin from the list", () => {
    expect(adminChange(user("user", null), true)).toEqual({
      role: "admin",
      adminSource: "env",
    })
  })

  it("an unproven email on the list gets nothing", () => {
    expect(adminChange(user("user", null, false), true)).toBeNull()
  })

  it("an email taken off the list stops being an admin", () => {
    expect(adminChange(user("admin", "env"), false)).toEqual({
      role: "user",
      adminSource: null,
    })
  })

  it("an admin made in Studio stays one, on the list or not", () => {
    expect(adminChange(user("admin", "studio"), false)).toBeNull()
    expect(adminChange(user("admin", "studio"), true)).toBeNull()
  })

  it("admins from before the column get a source, and keep the role", () => {
    expect(adminChange(user("admin", null), true)).toEqual({ adminSource: "env" })
    expect(adminChange(user("admin", null), false)).toEqual({
      adminSource: "studio",
    })
  })

  it("nothing changes for anyone else", () => {
    expect(adminChange(user("user", null), false)).toBeNull()
    expect(adminChange(user("admin", "env"), true)).toBeNull()
  })
})
