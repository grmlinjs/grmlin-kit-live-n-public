// A platform admin is also a normal account. Studio sees across spaces;
// /space only shows the spaces the admin is a member of, like anyone else.
// "Log in as" swaps the whole session, and nothing carries over afterwards.
import { expect, test } from "@playwright/test"

test("a platform admin gets no back door into spaces, and Log in as doesn't leak", async ({
  page,
}) => {
  await page.goto("/studio/login")
  await page.getByRole("button", { name: /SaaS admin/i }).click()
  await expect(page).toHaveURL(/\/studio$/)

  // The admin's own spaces (it gets a personal one if it has none).
  await page.goto("/space")
  await expect(page).toHaveURL(/\/space\/[^/]+$/)
  const mine = await (await page.request.get("/api/me/workspaces")).json()
  const mySlugs = (mine as { slug: string }[]).map((s) => s.slug)
  expect(mySlugs).not.toContain("grmlin")

  // Someone else's space: not in the app, not in the API. Same 404 as a
  // space that doesn't exist, so it can't even tell the space is there.
  await page.goto("/space/grmlin/support")
  await expect(page).not.toHaveURL(/\/space\/grmlin/)
  for (const path of ["sites", "support", "billing"])
    expect(
      (await page.request.get(`/api/spaces/grmlin/${path}`)).status()
    ).toBe(404)
  expect(
    (
      await page.request.post("/api/spaces/grmlin/support", {
        data: { subject: "From the admin", body: "Should not land" },
      })
    ).status()
  ).toBe(404)

  // Better Auth's own space endpoints check membership too, whatever the
  // platform role: no members list, no invitations, no edits.
  const list = (await (
    await page.request.get("/api/admin/workspaces")
  ).json()) as { id: string; slug: string }[]
  const grmlin = list.find((w) => w.slug === "grmlin")!
  expect(grmlin).toBeDefined()
  const full = await page.request.get(
    `/api/auth/organization/get-full-organization?organizationId=${grmlin.id}`
  )
  expect(full.ok() && (await full.json())?.members).toBeFalsy()
  for (const [path, data] of [
    [
      "invite-member",
      { email: "x@example.com", role: "member", organizationId: grmlin.id },
    ],
    ["update", { organizationId: grmlin.id, data: { name: "Hijacked" } }],
  ] as const)
    expect(
      (await page.request.post(`/api/auth/organization/${path}`, { data })).ok()
    ).toBe(false)

  // Back and forth: Studio still works after visiting /space.
  await page.goto("/studio/tenants")
  await expect(page.getByText("grmlin").first()).toBeVisible()

  // Log in as Lena (on Grmlin Inc's team): the session is hers now.
  await page.goto("/studio/users?q=lena")
  await page.getByRole("button", { name: "Log in as" }).first().click()
  await expect(page).toHaveURL(/\/space\/grmlin/)
  // While acting as her, Studio and the admin API are closed.
  expect((await page.request.get("/api/admin/stats")).status()).toBe(403)
  await page.goto("/studio")
  await expect(page).toHaveURL(/\/studio\/login/)

  // Stop: back to being the admin, with the admin's rights only.
  await page.goto("/space/grmlin")
  await page.getByRole("button", { name: "Stop" }).click()
  await expect(page).toHaveURL(/\/studio/)
  expect((await page.request.get("/api/admin/stats")).status()).toBe(200)
  expect((await page.request.get("/api/spaces/grmlin/sites")).status()).toBe(
    404
  )
  // /space opens the admin's own space, not the one Lena was last in.
  await page.goto("/space")
  await expect(page).toHaveURL(/\/space\/[^/]+$/)
  expect(mySlugs).toContain(new URL(page.url()).pathname.split("/")[2])
})
