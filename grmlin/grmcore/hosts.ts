// ============================================================
// Subdomains (<name>.domain.com): the shared rules (browser, server, edge)
// ============================================================
// Core routing: a request for <name>.<domain> goes to the one module that
// claims subdomains (module.ts → subdomains: true; today: sites).
// Plain functions with no imports, so the Netlify edge function, the Node
// server, the Worker, the dev server and the app all agree on what counts.
// ============================================================

/** Subdomains nobody can claim (yours, or confusing for visitors). */
export const RESERVED_SUBDOMAINS = [
  "www",
  "app",
  "api",
  "admin",
  "studio",
  "portal",
  "docs",
  "blog",
  "changelog",
  "waitlist",
  "help",
  "support",
  "status",
  "mail",
  "email",
  "smtp",
  "cdn",
  "static",
  "assets",
  "img",
  "images",
  "media",
  "files",
  "dev",
  "staging",
  "test",
  "beta",
  "auth",
  "login",
  "signup",
  "account",
  "billing",
  "dashboard",
  "settings",
  "about",
  "pricing",
  "contact",
  "privacy",
  "terms",
  "legal",
  "security",
  "sites",
  "site",
  "my",
  "me",
  "you",
  "team",
  "teams",
  "org",
  "root",
  "system",
  "official",
]

/** 3–32 lowercase letters, numbers or dashes, no dash at either end. */
export const SUBDOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/

/** Why `name` can't be a subdomain, or null when it can. */
export function subdomainProblem(name: string): string | null {
  if (!SUBDOMAIN_PATTERN.test(name))
    return "3–32 lowercase letters, numbers or dashes (no dash at the start or end)"
  if (RESERVED_SUBDOMAINS.includes(name)) return "That name is reserved"
  return null
}

/**
 * The subdomain of a request host, or null for the main app.
 *   jane.acme.com      → "jane"   (rootDomain "acme.com")
 *   jane.localhost:5173 → "jane"  (development)
 *   acme.com, www.acme.com, localhost:5173 → null
 */
export function subdomainFromHost(
  host: string | null | undefined,
  rootDomain: string
): string | null {
  if (!host) return null
  const hostname = host.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "")
  for (const root of [rootDomain.toLowerCase(), "localhost"]) {
    if (hostname.endsWith(`.${root}`)) {
      const sub = hostname.slice(0, -root.length - 1)
      if (!sub || sub.includes(".") || RESERVED_SUBDOMAINS.includes(sub))
        return null
      return sub
    }
  }
  return null
}
