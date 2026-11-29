// The sites module end to end: create in /app, publish, visit <slug>.localhost.
import { expect, test } from "@playwright/test"

test("create, publish and visit a site on its subdomain", async ({
  page,
  baseURL,
}) => {
  const port = new URL(baseURL!).port
  const slug = `e2e-${Date.now().toString(36)}`
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))

  await page.goto("/login")
  await page.getByRole("button", { name: /space owner/i }).click()
  await expect(page.getByText(/^Welcome/)).toBeVisible()

  await page.getByRole("link", { name: "Sites", exact: true }).click()
  await expect(page).toHaveURL(/\/space\/grmlin\/sites$/)
  await page.getByRole("button", { name: "New site" }).click()
  await page.getByLabel("Name on the page").fill("E2E Person")
  await page.getByLabel("Address").fill(slug)
  await expect(page.getByText("Available ✓")).toBeVisible()
  // A reserved name is refused before it reaches the server.
  await page.getByLabel("Address").fill("www")
  await expect(page.getByText("That name is reserved")).toBeVisible()
  await page.getByLabel("Address").fill(slug)
  await page.getByRole("button", { name: "Create site" }).click()

  await expect(page).toHaveURL(/\/space\/grmlin\/sites\/[0-9a-f-]{36}$/)
  const id = page.url().split("/").pop()!
  try {
    // Draft: the subdomain says there's nothing yet.
    const draft = await page.request.get(`http://${slug}.localhost:${port}/`)
    expect(draft.status()).toBe(404)

    await page.getByRole("switch", { name: "Draft" }).click()
    await expect(page.getByText("Published, it's live")).toBeVisible()

    const live = await page.request.get(`http://${slug}.localhost:${port}/`)
    expect(live.status()).toBe(200)
    expect(await live.text()).toContain("E2E Person")
    expect(live.headers()["content-security-policy"]).toContain(
      "default-src 'none'"
    )
  } finally {
    await page.evaluate(
      (siteId) =>
        fetch(`/api/spaces/grmlin/sites/${siteId}`, { method: "DELETE" }),
      id
    )
  }
  expect(errors).toEqual([])
})
