// The paths a solo dev breaks most: public pages, and the three logins.
import { expect, test, type Page } from "@playwright/test"

/** Collect page errors; each test asserts there were none. */
function watchErrors(page: Page) {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    // Vite re-optimising deps on a cold start is not an app error.
    if (m.type() === "error" && !m.text().includes("Outdated Optimize Dep"))
      errors.push(m.text())
  })
  return errors
}

async function devLogin(page: Page, loginPath: string, label: RegExp) {
  await page.goto(loginPath)
  await page.getByRole("button", { name: label }).click()
}

test("website, blog and docs render", async ({ page }) => {
  const errors = watchErrors(page)
  for (const path of [
    "/",
    "/blog",
    "/blog/introducing-grmlin",
    "/docs",
    "/docs/getting-started/quick-start",
    "/pricing",
    "/privacy",
    "/changelog",
    "/changelog/waitlist",
    "/waitlist",
  ]) {
    const res = await page.goto(path)
    expect(res?.status(), path).toBeLessThan(400)
    await expect(page.locator("h1, h2").first()).toBeVisible()
    await expect(page).toHaveTitle(/\S/)
  }
  // The feeds are RSS, newest first.
  for (const feed of ["/blog/rss.xml", "/changelog/rss.xml"]) {
    const res = await page.request.get(feed)
    expect(res.headers()["content-type"], feed).toMatch(/rss\+xml/)
    expect(await res.text(), feed).toMatch(/<rss version="2.0"[\s\S]*<item>/)
  }
  // Unknown pages are a 404 page, not a crash.
  await page.goto("/no-such-page")
  await expect(page.getByText(/not found|404/i).first()).toBeVisible()
  expect(errors).toEqual([])
})

test("Studio → Modules lists every module, guarding dependencies", async ({
  page,
}) => {
  await devLogin(page, "/studio/login", /SaaS admin/i)
  await expect(page).toHaveURL(/\/studio$/)
  await page.goto("/studio/modules")
  for (const name of ["Blog", "Docs", "Uploads", "Team", "Billing", "Sites"])
    await expect(page.getByRole("switch", { name, exact: true })).toBeVisible()
  // Sites needs uploads, so uploads can't be switched off while sites is on.
  await expect(
    page.getByRole("switch", { name: "Uploads", exact: true })
  ).toBeDisabled()
})

test("space owner → /space/grmlin", async ({ page }) => {
  const errors = watchErrors(page)
  await devLogin(page, "/login", /space owner/i)
  await expect(page).toHaveURL(/\/space\/grmlin$/)
  await expect(page.getByText("Grmlin Inc").first()).toBeVisible()
  // The demo seed puts Grmlin Inc on Pro: the example Pro feature is unlocked.
  await expect(page.getByText("A Pro feature")).toBeVisible()
  await page.getByRole("link", { name: "Team", exact: true }).click()
  await expect(page).toHaveURL(/\/space\/grmlin\/team/)
  // ⌘K jumps to any page of the space.
  await page.keyboard.press("ControlOrMeta+k")
  await page.getByPlaceholder("Jump to a page or space…").fill("billing")
  // Enter picks the highlighted item: wait until the list is filtered, as a
  // person would, or a busy machine presses it on the unfiltered list.
  await expect(page.getByRole("option", { name: /Team/ })).toHaveCount(0)
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/space\/grmlin\/billing$/)
  expect(errors).toEqual([])
})

test("SaaS admin → /studio", async ({ page }) => {
  const errors = watchErrors(page)
  await devLogin(page, "/studio/login", /SaaS admin/i)
  await expect(page).toHaveURL(/\/studio$/)
  // A module's tiles on the overview, and its own Studio page.
  await expect(page.getByText("Live sites")).toBeVisible()
  await page.getByRole("link", { name: "Tenants", exact: true }).click()
  await expect(page.getByText("grmlin").first()).toBeVisible()
  await page.getByRole("link", { name: "Sites", exact: true }).click()
  await expect(page.getByText("whatever.grmlin.org")).toBeVisible()
  expect(errors).toEqual([])
})

test("guest → /portal/grmlin", async ({ page }) => {
  const errors = watchErrors(page)
  await devLogin(page, "/portal/grmlin/login", /guest/i)
  // Anchored: /portal/grmlin/login would match too, before sign-in is done.
  await expect(page).toHaveURL(/\/portal\/grmlin$/)
  // A guest can't get into the team's space: back to their portal.
  await page.goto("/space/grmlin")
  await expect(page).toHaveURL(/\/portal\/grmlin$/)
  expect(errors).toEqual([])
})

test("a guest can't list the team; the owner can", async ({ page }) => {
  const members = () =>
    page.evaluate(async () => {
      const r = await fetch(
        "/api/auth/organization/get-full-organization?organizationSlug=grmlin",
        { credentials: "include" }
      )
      return r.status
    })
  await devLogin(page, "/portal/grmlin/login", /guest/i)
  await expect(page).toHaveURL(/\/portal\/grmlin$/)
  expect(await members()).toBe(403)

  await page.context().clearCookies()
  await devLogin(page, "/login", /space owner/i)
  await expect(page).toHaveURL(/\/space\/grmlin/)
  expect(await members()).toBe(200)
})

test("dark mode switch is local and sticks", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await devLogin(page, "/login", /space owner/i)
  await expect(page).toHaveURL(/\/space\/grmlin$/)
  const html = page.locator("html")
  await expect(html).not.toHaveClass(/dark/) // OS preference ignored
  await page.getByRole("switch", { name: /dark mode/i }).click()
  await expect(html).toHaveClass(/dark/)
  await page.reload()
  await expect(html).toHaveClass(/dark/)
})
