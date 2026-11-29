// Two-factor sign-in: turn it on, sign in with a code, turn it off.
// Uses Noah (a demo person no other test signs in as); `bun run grm:db:seed`
// turns it off again if a run stops halfway.
import { createHmac } from "node:crypto"

import { expect, test, type Page } from "@playwright/test"

const EMAIL = "noah@northwind.example"
const PASSWORD = "grmlin-dev-password"

/** The current 6-digit code for a base32 secret (RFC 6238, what apps show). */
function totp(secret: string, at = Date.now()) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
  let bits = ""
  for (const c of secret.replace(/=+$/, "").toUpperCase())
    bits += alphabet.indexOf(c).toString(2).padStart(5, "0")
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)))
  const h = createHmac("sha1", key).update(counter).digest()
  const o = h[h.length - 1]! & 0xf
  const n = (h.readUInt32BE(o) & 0x7fffffff) % 1_000_000
  return String(n).padStart(6, "0")
}

async function passwordStep(page: Page) {
  await page.getByLabel("Your password").fill(PASSWORD)
  await page.getByRole("button", { name: "Continue" }).click()
}

test("turn on two-factor, sign in with a code, turn it off", async ({
  page,
  context,
}) => {
  await page.goto("/login")
  await page.getByLabel("Email").fill(EMAIL)
  await page.getByLabel("Password").fill(PASSWORD)
  await page.getByRole("button", { name: "Login" }).click()
  await expect(page).toHaveURL(/\/space\//)

  await page.goto("/account/security")
  await page.getByRole("button", { name: "Turn on" }).click()
  await passwordStep(page)
  const secret = (await page.getByTestId("totp-secret").textContent())!.trim()
  await page.getByLabel("Code").fill(totp(secret))
  await page.getByRole("button", { name: "Turn on" }).click()
  await expect(page.getByRole("list", { name: "Backup codes" })).toBeVisible()
  await page.getByRole("button", { name: "I've saved them" }).click()
  await expect(page.getByText("Two-factor sign-in is on.")).toBeVisible()

  // A new sign-in asks for the code.
  await context.clearCookies()
  await page.goto("/login")
  await page.getByLabel("Email").fill(EMAIL)
  await page.getByLabel("Password").fill(PASSWORD)
  await page.getByRole("button", { name: "Login" }).click()
  await expect(page).toHaveURL(/\/login\/two-factor/)
  await page.getByLabel("Code").fill("000000")
  await page.getByRole("button", { name: "Verify" }).click()
  await expect(page.getByText(/didn't work/)).toBeVisible()
  await page.getByLabel("Code").fill(totp(secret))
  await page.getByRole("button", { name: "Verify" }).click()
  await expect(page).toHaveURL(/\/space\//)

  // And off again.
  await page.goto("/account/security")
  await page.getByRole("button", { name: "Turn off" }).click()
  await passwordStep(page)
  await expect(page.getByText("Two-factor sign-in is off.")).toBeVisible()
})
