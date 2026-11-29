// ============================================================
// Spaces (tenants): the URL rules, shared by browser and server
// ============================================================
// A space lives at /space/<slug>. Plain functions with no imports.
// (Better Auth calls a space an "organization"; only grmcore/auth uses that word.)
// ============================================================

/** Slugs that would collide with /space/<page> URLs, or read badly. */
export const RESERVED_SPACE_SLUGS = [
  "new",
  "join",
  "invite",
  "settings",
  "account",
  "api",
  "admin",
  "studio",
  "app",
]

/** 2–40 lowercase letters, numbers or dashes; no dash at either end. */
export const SPACE_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/

/** Why `slug` can't address a space, or null when it can. */
export function spaceSlugProblem(slug: string): string | null {
  if (!SPACE_SLUG_PATTERN.test(slug))
    return "2–40 lowercase letters, numbers or dashes (no dash at the start or end)"
  if (RESERVED_SPACE_SLUGS.includes(slug)) return "That address is reserved"
  return null
}

/** "Ada Owner" → "ada-owner" (for suggesting a slug from a name). */
export const toSpaceSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "")

/** How long a space's old slug keeps redirecting and stays unclaimable. */
export const RETIRED_SLUG_DAYS = 90
