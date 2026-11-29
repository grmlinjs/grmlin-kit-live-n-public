// ============================================================
// The client's IP address, from the one header that can be trusted
// ============================================================
// Each host puts the real client IP in its own header and overwrites whatever
// the client sent there. Every other header can be set by the client, so we
// read only the one that belongs to the target (grmlin.config.ts → target):
//
//   netlify    → x-nf-client-connection-ip
//   cloudflare → cf-connecting-ip
//   node       → x-forwarded-for (the last entry, added by your proxy)
//
// Behind something else (Fly: fly-client-ip, nginx: x-real-ip), set
// CLIENT_IP_HEADER. Used for sign-in rate limits and the audit log.
// ============================================================
import grmlinConfig from "~grmcore/current"
import { env } from "~grmcore/server/env.server"

const TARGET_HEADER = {
  netlify: "x-nf-client-connection-ip",
  cloudflare: "cf-connecting-ip",
  node: "x-forwarded-for",
} as const

/** The header to read the client IP from (lowercase). */
export function clientIpHeader(): string {
  return (
    env().CLIENT_IP_HEADER?.toLowerCase() ?? TARGET_HEADER[grmlinConfig.target]
  )
}

/** The client's IP, or null when the trusted header is missing. */
export function clientIp(request: Request | undefined): string | null {
  const value = request?.headers.get(clientIpHeader())
  if (!value) return null
  // x-forwarded-for is "client, proxy1, proxy2": the entry your own proxy
  // appended (the last) is the only one a client can't choose.
  return value.split(",").at(-1)?.trim() || null
}
