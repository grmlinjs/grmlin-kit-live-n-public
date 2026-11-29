// The space id we send to a payment provider comes back in its webhooks
// (Paddle custom_data, Polar metadata). A buyer can set that data themselves
// (Paddle.js opens a checkout in the browser with any customData), so a bare
// id could point a payment at someone else's space and replace its plan. The
// server signs the id with the app's secret when it makes the checkout; a
// webhook only believes an id whose signature checks out.
import { env } from "~grmcore/server/env.server"

const enc = new TextEncoder()

async function key() {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(`billing-space:${env().BETTER_AUTH_SECRET}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
}

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("")

/** The signature that goes next to the space id in the provider's data. */
export async function signSpace(spaceId: string) {
  return hex(await crypto.subtle.sign("HMAC", await key(), enc.encode(spaceId)))
}

/** True when `sig` was made by signSpace for this space id. */
export async function spaceSigOk(spaceId: string, sig: unknown) {
  if (!spaceId || typeof sig !== "string") return false
  const want = await signSpace(spaceId)
  if (sig.length !== want.length) return false
  let diff = 0
  for (let i = 0; i < want.length; i++) diff |= sig.charCodeAt(i) ^ want.charCodeAt(i)
  return diff === 0
}
