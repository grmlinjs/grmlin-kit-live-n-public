// Roles from grmlin.config.ts → roles: what each may do, and handing over ownership.
import { expect, test, type Page } from "@playwright/test"

async function signIn(page: Page, email: string) {
  await page.goto("/login")
  const status = await page.evaluate(
    async (e) =>
      (
        await fetch("/api/auth/sign-in/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: e, password: "grmlin-dev-password" }),
        })
      ).status,
    email
  )
  expect(status).toBe(200)
}

const call = (page: Page, method: string, url: string, body?: unknown) =>
  page.evaluate(
    async ([m, u, b]) =>
      (
        await fetch(u as string, {
          method: m as string,
          headers: { "Content-Type": "application/json" },
          body: b === undefined ? undefined : JSON.stringify(b),
        })
      ).status,
    [method, url, body] as const
  )

test("a member edits sites but can't publish, delete or manage people", async ({
  page,
}) => {
  await signIn(page, "lena@grmlin.example") // member: site:create, site:update
  await page.goto("/space/grmlin/sites")
  await expect(
    page.getByRole("link", { name: "Team", exact: true })
  ).toHaveCount(0)
  await expect(page.getByRole("button", { name: "New site" })).toBeVisible()
  await page.getByRole("link", { name: "Edit" }).first().click()
  await expect(page.getByRole("switch", { name: /live|draft/i })).toBeDisabled()
  await expect(page.getByRole("button", { name: "Delete site" })).toHaveCount(0)

  // The API says the same, whatever the page shows.
  const id = page.url().split("/").pop()!
  const site = `/api/spaces/grmlin/sites/${id}`
  expect(await call(page, "PUT", site, { published: false })).toBe(403)
  expect(await call(page, "DELETE", site)).toBe(403)
  expect(await call(page, "PUT", site, {})).toBe(200) // editing is allowed
  expect(await call(page, "POST", "/api/spaces/grmlin/billing/portal")).toBe(
    403
  )
})

test("an owner hands ownership over, and gets it back", async ({ page }) => {
  await signIn(page, "owner@example.com")
  await page.goto("/space/grmlin/team")
  await expect(page.getByText("Guests", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "More for Kofi Mensah" }).click()
  await page.getByRole("menuitem", { name: "Transfer ownership" }).click()
  await expect(page.getByText(/takes over its billing/)).toBeVisible()
  await page.getByRole("button", { name: "Transfer ownership" }).click()
  await expect(page.getByText("Ownership transferred.")).toBeVisible()

  // Ada is an admin now: she can't touch the owner.
  await expect(
    page.getByRole("button", { name: "More for Kofi Mensah" })
  ).toHaveCount(0)

  // Kofi gives it back the same way.
  await signIn(page, "kofi@grmlin.example")
  await page.goto("/space/grmlin/team")
  await page.getByRole("button", { name: "More for Ada Owner" }).click()
  await page.getByRole("menuitem", { name: "Transfer ownership" }).click()
  await page.getByRole("button", { name: "Transfer ownership" }).click()
  await expect(page.getByText("Ownership transferred.")).toBeVisible()
  await expect(
    page.getByRole("button", { name: "More for Ada Owner" })
  ).toHaveCount(0)
})
