// ============================================================
// Areas: where module pages and API endpoints are mounted
// ============================================================
// A module's folders are named after these areas (docs.grmlin.org/modules §4):
//   app/modules/<id>/space/…        → pages at  /<space url>/<id>/…
//   app/modules/<id>/api/space/…    → API at    <space api>/<id>/…
// This file is the only place the mount points are written down.
// ============================================================

/** Areas a module can add pages to. */
export const PAGE_AREAS = [
  "public",
  "account",
  "space",
  "studio",
  "portal",
] as const
export type PageArea = (typeof PAGE_AREAS)[number]

/** Areas a module can add API endpoints to. */
export const API_AREAS = ["public", "account", "space", "studio"] as const
export type ApiArea = (typeof API_AREAS)[number]

/** URL prefix of each page area (React Router path, no leading slash). */
export const PAGE_MOUNT: Record<PageArea, string> = {
  public: "",
  account: "account",
  space: "space/:slug",
  studio: "studio",
  portal: "portal/:slug",
}

/** Path prefix of each API area. */
export const API_MOUNT: Record<ApiArea, string> = {
  public: "/api/public",
  account: "/api/account",
  space: "/api/spaces/:slug",
  studio: "/api/studio",
}

/**
 * Module ids that would collide with core URLs. A module mounts at
 * /<id>, /space/<slug>/<id>, /studio/<id>, /portal/<slug>/<id> and
 * /api/…/<id>, so this is every first segment core uses in any of those
 * (app/routes.ts and grmcore/server/api/router.server.ts). Add to it when core
 * gets a new page or endpoint there.
 */
export const RESERVED_MODULE_IDS = [
  // /api/<…>
  "admin",
  "api",
  "api-keys",
  "auth",
  "cron",
  "health",
  "hosts",
  "me",
  "public",
  "spaces",
  "webhooks",
  "workspace",
  // Top-level pages
  "about",
  "account",
  "app",
  "contact",
  "core",
  "grmcore",
  "faq",
  "forgot-password",
  "invite",
  "login",
  "logout",
  "portal",
  "pricing",
  "reset-password",
  "signup",
  "space",
  "studio",
  "verify-email",
  // Space and Studio pages
  "audit",
  "content",
  "credentials",
  "data",
  "database",
  "modules",
  "new",
  "project",
  "security",
  "settings",
  "site",
  "tenants",
  "users",
]

/**
 * A URL inside a space: spacePath("grmlin", "sites", id) → "/space/grmlin/sites/<id>".
 * Use it instead of writing "/space/…" by hand, so mount points stay in one place.
 */
export function spacePath(slug: string, ...segments: (string | number)[]) {
  return [
    `/${PAGE_MOUNT.space.replace(":slug", encodeURIComponent(slug))}`,
    ...segments.map((s) => String(s).replace(/^\/+|\/+$/g, "")).filter(Boolean),
  ].join("/")
}

/** An API URL inside a space: spaceApi("grmlin", "sites") → "/api/spaces/grmlin/sites". */
export function spaceApi(slug: string, ...segments: (string | number)[]) {
  return [
    API_MOUNT.space.replace(":slug", encodeURIComponent(slug)),
    ...segments.map((s) => String(s).replace(/^\/+|\/+$/g, "")).filter(Boolean),
  ].join("/")
}
