// API keys: a space key calls its space's API with its role, nothing else.
import { expect, test } from "@playwright/test"

test("a space key works on its own space, with its role, until revoked", async ({
  page,
  request,
}) => {
  await page.goto("/login")
  await page.getByRole("button", { name: /space owner/i }).click()
  await expect(page).toHaveURL(/\/space\/grmlin$/)
  await page.goto("/space/grmlin/settings")
  // A name per run: a run that failed half-way leaves its key behind.
  const keyName = `e2e worker ${Date.now()}`
  await page.getByLabel("Name", { exact: true }).last().fill(keyName)
  await page.getByRole("button", { name: "Create key" }).click()
  const token = (await page.getByTestId("new-api-key").textContent())!.trim()
  expect(token).toMatch(/^grm_test_/)

  // No cookies here: just the key. It acts as a Member (the default).
  const auth = { Authorization: `Bearer ${token}` }
  const sites = await request.get("/api/spaces/grmlin/sites", { headers: auth })
  expect(sites.status()).toBe(200)
  expect((await sites.json()).length).toBeGreaterThan(0)
  const id = (await sites.json())[0].id
  // Members can't publish, so neither can the key.
  expect(
    (
      await request.put(`/api/spaces/grmlin/sites/${id}`, {
        headers: auth,
        data: { published: false },
      })
    ).status()
  ).toBe(403)
  // Other spaces don't exist for it; nor does the admin API; nor key management.
  expect(
    (
      await request.get("/api/spaces/northwind/sites", { headers: auth })
    ).status()
  ).toBe(404)
  expect(
    (await request.get("/api/admin/stats", { headers: auth })).status()
  ).toBe(403)
  expect(
    (
      await request.get("/api/spaces/grmlin/api-keys", { headers: auth })
    ).status()
  ).toBe(403)

  // Over the limit (120 a minute): 429 with Retry-After, and the next call
  // is refused too. A slow database can stretch the burst across a minute
  // boundary (the window resets), so up to three rounds.
  let refused = false
  for (let round = 0; round < 3 && !refused; round++) {
    const burst = await Promise.all(
      Array.from({ length: 125 }, () =>
        request.get("/api/spaces/grmlin/sites", { headers: auth })
      )
    )
    const limited = burst.find((r) => r.status() === 429)
    if (!limited) continue
    expect(Number(limited.headers()["retry-after"])).toBeGreaterThan(0)
    const next = await request.get("/api/spaces/grmlin/sites", {
      headers: auth,
    })
    refused = next.status() === 429
  }
  expect(refused).toBe(true)

  // Revoke: it stops working at once.
  await page.getByRole("button", { name: "Done" }).click()
  await page.getByRole("button", { name: `Revoke ${keyName}` }).click()
  await page.getByRole("button", { name: "Revoke" }).click()
  await expect(page.getByText(keyName)).toHaveCount(0)
  expect(
    (await request.get("/api/spaces/grmlin/sites", { headers: auth })).status()
  ).toBe(401)
})

test("/api/openapi.json lists core and module endpoints", async ({
  request,
}) => {
  const res = await request.get("/api/openapi.json")
  expect(res.status()).toBe(200)
  const doc = await res.json()
  expect(doc.openapi).toBe("3.1.0")
  expect(doc.paths["/api/spaces/{slug}/sites/{id}"].put.tags).toEqual(["sites"])
  expect(doc.paths["/api/spaces/{slug}/billing"].get.summary).toMatch(/plan/)
  expect(doc.paths["/api/admin/stats"].get.security[0]).toEqual({
    platformKey: [],
  })
  expect(doc.paths["/api/auth/*"]).toBeUndefined()
  // The body schema the handler checks is the documented request body.
  const open = doc.paths["/api/spaces/{slug}/support"].post
  expect(open.requestBody.content["application/json"].schema).toMatchObject({
    type: "object",
    required: ["subject", "body"],
  })
})
