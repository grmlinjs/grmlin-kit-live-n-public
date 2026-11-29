// Support: a space opens a ticket, you answer from Studio, they see the reply.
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

test("a ticket goes from the space to Studio and back", async ({ page }) => {
  const subject = `Export to CSV ${Date.now()}`

  // Lena (a member) asks.
  await signIn(page, "lena@grmlin.example")
  await page.goto("/space/grmlin/support")
  await page.getByRole("button", { name: "New ticket" }).click()
  await page.getByLabel("Subject").fill(subject)
  await page.getByLabel("Message").fill("Can we export our sites list as CSV?")
  await page.getByRole("button", { name: "Send" }).click()
  await expect(page.getByRole("heading", { name: subject })).toBeVisible()
  const ticketUrl = page.url()

  // You answer in Studio.
  await page.context().clearCookies()
  await page.goto("/studio/login")
  await page.getByRole("button", { name: /SaaS admin/i }).click()
  await expect(page).toHaveURL(/\/studio$/)
  await expect(page.getByText("Open tickets")).toBeVisible()
  await page.goto("/studio/support")
  await page.getByRole("link", { name: new RegExp(subject) }).click()
  await page
    .getByLabel("Reply")
    .fill("Not yet, but it's on the list. I'll tell you when it ships.")
  await page.getByRole("button", { name: "Send reply" }).click()
  await expect(page.getByText("it's on the list")).toBeVisible()
  await expect(page.getByText("Waiting", { exact: true }).first()).toBeVisible()

  // Lena sees it, and closes the ticket.
  await signIn(page, "lena@grmlin.example")
  await page.goto("/space/grmlin/support")
  const row = page.getByRole("link", { name: new RegExp(subject) })
  await expect(row.getByText("New reply")).toBeVisible()
  await page.goto(ticketUrl)
  await expect(page.getByText("it's on the list")).toBeVisible()
  await page.getByRole("button", { name: "Close ticket" }).click()
  await expect(page.getByRole("button", { name: "Reopen" })).toBeVisible()

  // Guests don't see the space's tickets.
  await signIn(page, "client@example.com")
  const res = await page.evaluate(
    async () => (await fetch("/api/spaces/grmlin/support")).status
  )
  expect(res).toBe(403)
})
