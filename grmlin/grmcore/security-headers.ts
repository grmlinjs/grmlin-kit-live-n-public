// ============================================================
// Security headers for pages (all targets)
// ============================================================
// One list, applied by: netlify.toml ([[headers]], keep in sync by hand),
// the Cloudflare Workers (deploy/cloudflare/shared.ts) and the Node server
// (deploy/node/server.ts). Public sites set their own, stricter CSP
// (app/modules/sites/server/sites-serve.server.ts).
//
// The app's Content-Security-Policy is a safe start (no plugins, no <base>
// hijack, framed only by this site). It doesn't limit scripts yet: analytics,
// chat widgets and OAuth providers each need their own sources. Tighten it once
// you know your list (https://csp-evaluator.withgoogle.com).
// ============================================================

export const securityHeaders: Record<string, string> = {
  // Nobody can put your app in an iframe (clickjacking).
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  // payment: Paddle's checkout overlay (/billing/pay) uses the browser's
  // Payment Request API for Apple Pay and Google Pay.
  "Permissions-Policy":
    'camera=(), microphone=(), geolocation=(), payment=(self "https://*.paddle.com")',
  // A starting Content-Security-Policy that can't break an integration: no
  // plugins (<object>/<embed>), no <base> hijack, and only this site may frame
  // it. Scripts, styles and connections aren't limited yet: analytics, chat,
  // Paddle and Sentry each need their own sources, so add script-src and
  // friends once you know your list.
  "Content-Security-Policy":
    "object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
  // HTTPS only for a year (ignored on http://localhost). No includeSubDomains,
  // so a subdomain you don't control yet can't get locked out.
  "Strict-Transport-Security": "max-age=31536000",
}

/** Add the headers a response doesn't already set (copies if immutable). */
export function withSecurityHeaders(response: Response): Response {
  const missing = Object.entries(securityHeaders).filter(
    ([k]) => !response.headers.has(k)
  )
  if (!missing.length) return response
  let out = response
  try {
    for (const [k, v] of missing) out.headers.set(k, v)
  } catch {
    out = new Response(response.body, response)
    for (const [k, v] of missing) out.headers.set(k, v)
  }
  return out
}
