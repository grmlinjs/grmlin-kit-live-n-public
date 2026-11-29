// The root admin (ROOT_ADMIN_EMAIL / ROOT_ADMIN_PASSWORD): every email sign-in
// for that address brings the account in line with the environment first.
// Better Auth's user store is faked here; hashing is a readable stand-in.
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.stubEnv("DATABASE_URL", "postgres://test@localhost/test")
vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32))
vi.stubEnv("ROOT_ADMIN_EMAIL", "Root@Example.com")
vi.stubEnv("ROOT_ADMIN_PASSWORD", "the-env-password")

const { rootAdminHook } = await import(
  "~grmcore/server/auth/auth-root-admin.server"
)

type Row = {
  user: { id: string; email: string; emailVerified: boolean; role: string }
  accounts: { providerId: string; password?: string | null }[]
}

function fakeCtx(path: string, email: string, existing?: Row) {
  const state = {
    row: existing,
    sessionsCleared: false,
    created: false,
  }
  const ctx = {
    path,
    body: { email, password: "whatever was typed" },
    context: {
      password: {
        hash: async (p: string) => `hashed:${p}`,
        verify: async ({ password, hash }: { password: string; hash: string }) =>
          hash === `hashed:${password}`,
      },
      internalAdapter: {
        findUserByEmail: async () => state.row ?? null,
        createUser: async (user: Record<string, unknown>) => {
          state.created = true
          state.row = {
            user: { id: "u1", ...(user as Omit<Row["user"], "id">) },
            accounts: [],
          }
          return state.row.user
        },
        linkAccount: async (a: Record<string, unknown>) => {
          state.row!.accounts.push(a as Row["accounts"][number])
        },
        updatePassword: async (_id: string, hash: string) => {
          state.row!.accounts.find((a) => a.providerId === "credential")!.password =
            hash
        },
        updateUser: async (_id: string, data: Record<string, unknown>) => {
          Object.assign(state.row!.user, data)
        },
        deleteUserSessions: async () => {
          state.sessionsCleared = true
        },
        deleteUser: async () => {
          state.row = undefined
        },
      },
    },
  }
  return { ctx, state }
}

const signIn = "/sign-in/email"

describe("root admin", () => {
  let existing: Row
  beforeEach(() => {
    existing = {
      user: { id: "u1", email: "root@example.com", emailVerified: true, role: "admin" },
      accounts: [{ providerId: "credential", password: "hashed:the-env-password" }],
    }
  })

  it("creates the account on the first sign-in: confirmed, admin, the env password", async () => {
    const { ctx, state } = fakeCtx(signIn, "root@example.com")
    await rootAdminHook(ctx)
    expect(state.created).toBe(true)
    expect(state.row!.user).toMatchObject({ emailVerified: true, role: "admin" })
    expect(state.row!.accounts[0]!.password).toBe("hashed:the-env-password")
  })

  it("matches the address whatever its case", async () => {
    const { ctx, state } = fakeCtx(signIn, " ROOT@example.COM ")
    await rootAdminHook(ctx)
    expect(state.created).toBe(true)
  })

  it("a changed ROOT_ADMIN_PASSWORD replaces the old one and signs out every session", async () => {
    existing.accounts[0]!.password = "hashed:an-old-password"
    const { ctx, state } = fakeCtx(signIn, "root@example.com", existing)
    await rootAdminHook(ctx)
    expect(state.row!.accounts[0]!.password).toBe("hashed:the-env-password")
    expect(state.sessionsCleared).toBe(true)
  })

  it("leaves sessions alone when the password already matches", async () => {
    const { ctx, state } = fakeCtx(signIn, "root@example.com", existing)
    await rootAdminHook(ctx)
    expect(state.sessionsCleared).toBe(false)
  })

  it("puts back the admin role and the confirmed email", async () => {
    existing.user.role = "user"
    existing.user.emailVerified = false
    const { ctx, state } = fakeCtx(signIn, "root@example.com", existing)
    await rootAdminHook(ctx)
    expect(state.row!.user).toMatchObject({ role: "admin", emailVerified: true })
  })

  it("a sign-up with the root address makes nothing and asks to be hidden", async () => {
    const { ctx, state } = fakeCtx("/sign-up/email", "root@example.com")
    expect(await rootAdminHook(ctx)).toBe("hide")
    expect(state.created).toBe(false)
  })

  it("does nothing for anyone else", async () => {
    const { ctx, state } = fakeCtx(signIn, "someone@example.com")
    await rootAdminHook(ctx)
    expect(state.created).toBe(false)
  })
})
