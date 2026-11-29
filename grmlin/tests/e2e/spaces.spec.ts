// Spaces in the URL: old /app links, other people's spaces, renaming.
import { expect, test, type Page } from "@playwright/test"

async function asOwner(page: Page) {
  await page.goto("/login")
  await page.getByRole("button", { name: /space owner/i }).click()
  await expect(page.getByRole("heading", { name: /^Welcome/ })).toBeVisible()
}

test("old /app links land on the same page in your space", async ({ page }) => {
  await asOwner(page)
  await page.goto("/app")
  await expect(page).toHaveURL(/\/space\/grmlin$/)
  await page.goto("/app/sites")
  await expect(page).toHaveURL(/\/space\/grmlin\/sites$/)
  await page.goto("/app/billing?checkout=success")
  await expect(page).toHaveURL(/\/space\/grmlin\/billing\?checkout=success$/)
})

test("a space you're not in sends you back to yours", async ({ page }) => {
  await asOwner(page)
  await page.goto("/space/northwind")
  await expect(page).toHaveURL(/\/space\/grmlin$/)
  // …and its API says it doesn't exist (no hint that it does).
  const res = await page.request.get("/api/spaces/northwind/sites")
  expect(res.status()).toBe(404)
})

test("renaming a space keeps the old address working", async ({ page }) => {
  await asOwner(page)
  const renamed = `grmlin-${Date.now().toString(36)}`
  const rename = async (from: string, to: string) => {
    await page.goto(`/space/${from}/settings`)
    await page.getByLabel("Address").fill(to)
    await page.getByRole("button", { name: "Save" }).first().click()
    await expect(page).toHaveURL(new RegExp(`/space/${to}/settings$`))
  }
  try {
    await page.goto("/space/grmlin/settings")
    // Reserved words are refused before anything is saved.
    await page.getByLabel("Address").fill("new")
    await page.getByRole("button", { name: "Save" }).first().click()
    await expect(page.getByText("That address is reserved")).toBeVisible()

    await rename("grmlin", renamed)
    // The old URL follows the rename (page and API alike).
    await page.goto("/space/grmlin/sites")
    await expect(page).toHaveURL(new RegExp(`/space/${renamed}/sites$`))
    expect((await page.request.get("/api/spaces/grmlin/sites")).status()).toBe(
      200
    )
  } finally {
    // Back to the demo's slug (a space may reclaim its own old slug).
    await rename(renamed, "grmlin")
  }
  await expect(page.getByLabel("Address")).toHaveValue("grmlin")
})
