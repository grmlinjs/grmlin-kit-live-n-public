// Studio → Audit log: "log in as" and what the admin did meanwhile are recorded.
import { expect, test } from "@playwright/test"

test("logging in as someone is audited, with what you changed", async ({
  page,
}) => {
  await page.goto("/studio/login")
  await page.getByRole("button", { name: /SaaS admin/i }).click()
  await expect(page).toHaveURL(/\/studio$/)
  await page.goto("/studio/users?q=lena")
  await page.getByRole("button", { name: "Log in as" }).first().click()
  await expect(page).toHaveURL(/\/space\/grmlin/)

  // A change while acting as Lena: her name, then back.
  await page.goto("/account")
  const name = page.getByLabel("Name")
  await name.fill("Lena (via admin)")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText(/saved|updated/i).first()).toBeVisible()
  await name.fill("Lena Ortiz")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText(/saved|updated/i).first()).toBeVisible()

  await page.getByRole("button", { name: "Stop" }).click()
  await expect(page).toHaveURL(/\/studio/)
  await page.goto("/studio/audit?q=lena")
  const rows = page.locator("main")
  await expect(rows.getByText("as-user.auth").first()).toBeVisible()
  await expect(rows.getByText(/by admin@example\.com/).first()).toBeVisible()
  await page.goto("/studio/audit?q=admin.")
  await expect(page.getByText("admin.impersonate").first()).toBeVisible()
  await expect(page.getByText("admin.stop-impersonating").first()).toBeVisible()
})
