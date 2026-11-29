// The waitlist: join at /waitlist, see them in Studio, download, remove.
import { expect, test } from "@playwright/test"

test("join the waitlist, then find, download and remove them in Studio", async ({
  page,
  browser,
}) => {
  const email = `waiting-${Date.now()}@example.com`
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto("/waitlist?ref=e2e")
  await expect(
    visitor.getByRole("heading", { name: "Join the waitlist" })
  ).toBeVisible()
  await visitor.getByLabel("Your email").fill(email)
  await visitor.getByRole("button", { name: "Join the waitlist" }).click()
  // "Check your inbox", or (no working email here) "the email didn't go".
  await expect(
    visitor.getByText(/Check your inbox|the email didn't go/)
  ).toBeVisible()

  // A link without its code, or with a wrong one, says what to do.
  await visitor.goto("/waitlist/confirm")
  await expect(visitor.getByText(/missing its code/)).toBeVisible()
  await visitor.goto(`/waitlist/confirm?token=${"x".repeat(32)}`)
  await visitor.getByRole("button", { name: "Confirm my place" }).click()
  await expect(visitor.getByText(/doesn't work any more/)).toBeVisible()

  // Studio sees them, not confirmed yet, with where they came from.
  await page.goto("/studio/login")
  await page.getByRole("button", { name: /SaaS admin/i }).click()
  await expect(page).toHaveURL(/\/studio$/)
  await page.goto(`/studio/waitlist?q=${encodeURIComponent(email)}`)
  const row = page.getByRole("row").filter({ hasText: email })
  await expect(row.getByText("Not confirmed")).toBeVisible()
  await expect(row.getByText("e2e")).toBeVisible()

  // The CSV is confirmed people only, with a header row.
  const csv = await page.request.get("/api/studio/waitlist/export")
  expect(csv.headers()["content-type"]).toMatch(/text\/csv/)
  const text = await csv.text()
  expect(text.split("\r\n")[0]).toBe(
    "email,source,joined,confirmed,emailed_open"
  )
  expect(text).not.toContain(email)

  // Remove them (they asked by email).
  await row.getByRole("button", { name: `Remove ${email}` }).click()
  await page.getByRole("button", { name: "Remove", exact: true }).click()
  await expect(page.getByRole("row").filter({ hasText: email })).toHaveCount(0)

  // Not for anyone else: the list needs a platform admin.
  expect(
    (await visitor.request.get("/api/studio/waitlist")).status()
  ).toBeGreaterThanOrEqual(401)
})
