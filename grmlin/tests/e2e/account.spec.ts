// /account: the person's own pages, separate from any space.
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

test("profile, security and spaces live under /account", async ({ page }) => {
  await signIn(page, "owner@example.com")
  await page.goto("/space/grmlin")
  // The user menu leads to the account area.
  await page
    .getByRole("button", { name: /Ada Owner/ })
    .last()
    .click()
  await page.getByRole("menuitem", { name: "Account" }).click()
  await expect(page).toHaveURL(/\/account$/)
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible()

  // Rename yourself, then put it back.
  const name = page.getByLabel("Name")
  await name.fill("Ada Renamed")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText(/saved|updated/i).first()).toBeVisible()
  await name.fill("Ada Owner")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText(/saved|updated/i).first()).toBeVisible()

  await page.getByRole("link", { name: "Security" }).click()
  await expect(page.getByRole("heading", { name: "Security" })).toBeVisible()
  await expect(page.getByLabel("Current password")).toBeVisible()

  await page.getByRole("link", { name: "Your spaces" }).click()
  const row = page.getByRole("listitem").filter({ hasText: "Grmlin Inc" })
  await expect(row.getByText("Owner", { exact: true })).toBeVisible()
  // The only owner can't leave (a space always keeps one).
  await row.getByRole("button", { name: "Leave" }).click()
  await expect(
    page.getByText(/You're the only owner of Grmlin Inc/)
  ).toBeVisible()

  // Back to the space you came from.
  await page.getByRole("link", { name: "Back to Grmlin Inc" }).click()
  await expect(page).toHaveURL(/\/space\/grmlin$/)

  // The old personal settings URL goes to the account too.
  await page.goto("/app/settings")
  await expect(page).toHaveURL(/\/account$/)
})

test("space settings are for owners and admins only", async ({ page }) => {
  await signIn(page, "lena@grmlin.example") // a member
  await page.goto("/space/grmlin")
  await expect(page.getByText(/^Welcome, Lena/)).toBeVisible()
  await expect(page.getByRole("link", { name: "Settings" })).toHaveCount(0)
  await page.goto("/space/grmlin/settings")
  await expect(page).toHaveURL(/\/space\/grmlin$/)
  // A member's account still has everything personal.
  await page.goto("/account/spaces")
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: "Grmlin Inc" })
      .getByRole("button", { name: "Leave" })
  ).toBeVisible()
})
