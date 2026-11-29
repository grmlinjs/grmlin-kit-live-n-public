// Account → Your data (GDPR): download everything, delete the account. And
// Studio's "Delete account" runs the same checks, so a blocked deletion
// never half-happens (the person keeps a working login).
import { expect, test, type Page } from "@playwright/test"

const PASSWORD = "grmlin-dev-password"

async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login")
  return page.evaluate(
    async ([e, p]) =>
      (
        await fetch("/api/auth/sign-in/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: e, password: p }),
        })
      ).status,
    [email, password]
  )
}

/** POST from inside the page, so it carries the Origin Better Auth checks. */
async function post(page: Page, path: string, body: unknown) {
  return page.evaluate(
    async ([u, b]) => {
      const r = await fetch(u as string, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(b),
      })
      return { status: r.status, text: await r.text() }
    },
    [path, body]
  )
}

test("download your data, delete your account, and the checks that stop it", async ({
  browser,
  page,
}) => {
  // A throwaway account, made by the platform admin.
  await page.goto("/studio/login")
  await page.getByRole("button", { name: /SaaS admin/i }).click()
  await expect(page).toHaveURL(/\/studio$/)
  const email = `leaving-${Date.now()}@example.com`
  const created = await post(page, "/api/auth/admin/create-user", {
    email,
    password: PASSWORD,
    name: "Lee Leaving",
    data: { emailVerified: true },
  })
  expect(created.status, created.text).toBe(200)
  const userId = (JSON.parse(created.text) as { user: { id: string } }).user.id

  const them = await (await browser.newContext()).newPage()
  expect(await signIn(them, email)).toBe(200)
  // Their personal space.
  await them.goto("/space")
  await expect(them).toHaveURL(/\/space\/[^/]+$/)
  const slug = new URL(them.url()).pathname.split("/").pop()!

  // Download: one JSON file with their account in it.
  await them.goto("/account/data")
  await expect(them.getByRole("heading", { name: "Your data" })).toBeVisible()
  const [download] = await Promise.all([
    them.waitForEvent("download"),
    them.getByRole("link", { name: "Download my data" }).click(),
  ])
  const file = JSON.parse(
    await new Response(
      (await download.createReadStream()) as unknown as ReadableStream
    ).text()
  )
  expect(file.account.email).toBe(email)
  expect(file.spaces.map((s: { slug: string }) => s.slug)).toContain(slug)
  expect(JSON.stringify(file)).not.toMatch(/password|secret|token/i)

  // Delete: the dialog says what goes, then emails a link.
  await them.getByRole("button", { name: "Delete my account" }).click()
  await expect(them.getByText(/Deleted with you/)).toBeVisible()
  await them.getByRole("button", { name: "Email me the link" }).click()
  await expect(them.getByText("Check your inbox")).toBeVisible()

  // The only owner of a space others use is told what to do first.
  const owner = await (await browser.newContext()).newPage()
  expect(await signIn(owner, "owner@example.com")).toBe(200)
  await owner.goto("/account/data")
  await owner.getByRole("button", { name: "Delete my account" }).click()
  await expect(
    owner.getByText(/only owner of Grmlin Inc/).first()
  ).toBeVisible()
  await expect(
    owner.getByRole("button", { name: "Email me the link" })
  ).toHaveCount(0)

  // Studio: the same check. Refused, and the owner can still sign in.
  const ownerId = (
    (await (
      await page.request.get(
        "/api/auth/admin/list-users?searchValue=owner@example.com&searchField=email"
      )
    ).json()) as { users: { id: string }[] }
  ).users[0]!.id
  const refused = await post(page, "/api/auth/admin/remove-user", {
    userId: ownerId,
  })
  expect(refused.status).toBe(400)
  expect(refused.text).toMatch(/only owner of Grmlin Inc/)
  expect(await signIn(owner, "owner@example.com")).toBe(200)

  // Someone who isn't an admin can't remove anyone (and nothing is erased).
  const notAdmin = await post(owner, "/api/auth/admin/remove-user", { userId })
  expect(notAdmin.status).toBeGreaterThanOrEqual(400)
  expect(await signIn(them, email)).toBe(200)

  // Studio deletes the throwaway account: the personal space goes with it.
  const removed = await post(page, "/api/auth/admin/remove-user", { userId })
  expect(removed.status, removed.text).toBe(200)
  const spaces = (await (
    await page.request.get(`/api/admin/workspaces?q=${slug}`)
  ).json()) as { slug: string }[]
  expect(spaces.map((s) => s.slug)).not.toContain(slug)
  expect(await signIn(them, email)).toBe(401)
})
