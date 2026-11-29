// Billing without a provider account: the rules that keep a space from
// paying twice, on the demo spaces (grmcore/server/dev/demo-data.server.ts).
import { expect, test, type Page } from "@playwright/test"

async function signIn(page: Page, email: string) {
  await page.context().clearCookies()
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

const checkout = (page: Page, slug: string) =>
  page.request.post(`/api/spaces/${slug}/billing/checkout`, {
    data: { plan: "business", interval: "monthly" },
  })

test("an overdue space fixes its card in the portal, never a second checkout", async ({
  page,
}) => {
  await signIn(page, "liam@atlasfit.example")
  const res = await checkout(page, "atlas-fitness")
  expect(res.status()).toBe(409)
  expect(await res.json()).toMatchObject({
    code: "USE_PORTAL",
    error: expect.stringMatching(/overdue/),
  })
  await page.goto("/space/atlas-fitness/billing")
  await expect(
    page.getByText("The last payment didn't go through.")
  ).toBeVisible()
  await expect(page.getByRole("button", { name: /^Upgrade/ })).toHaveCount(0)
})

test("a plan set without a provider customer says so, and has no portal", async ({
  page,
}) => {
  // Kofi is an admin of Grmlin Inc, which the demo puts on Pro by hand.
  await signIn(page, "kofi@grmlin.example")
  expect((await checkout(page, "grmlin")).status()).toBe(409)
  const portal = await page.request.post("/api/spaces/grmlin/billing/portal")
  expect(portal.status()).toBe(409)
  expect(await portal.json()).toMatchObject({ code: "NO_CUSTOMER" })
  await page.goto("/space/grmlin/billing")
  await expect(page.getByText(/wasn.t bought through/)).toBeVisible()
  for (const button of await page
    .getByRole("button", { name: /^Switch/ })
    .all())
    await expect(button).toBeDisabled()
})

test("a member without billing:manage can't start a checkout", async ({
  page,
}) => {
  await signIn(page, "lena@grmlin.example")
  expect((await checkout(page, "grmlin")).status()).toBe(403)
})
