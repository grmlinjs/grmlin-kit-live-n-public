// ============================================================
// Route map: every URL in the app, switched by grmlin.config.ts
// ============================================================
// Folders under app/routes/ mirror these groups. Route modules stay thin:
// meta + clientLoader/clientAction + composing components from app/features.
//
// Modules (app/modules/<id>/) add their pages by folder: each area below
// mounts `moduleRoutes(…, area)`. See docs.grmlin.org/modules §4.
// ============================================================

import {
  type RouteConfig,
  index,
  layout,
  prefix,
  route,
} from "@react-router/dev/routes"

import { scanContent } from "../grmcore/content.ts"
import { PAGE_MOUNT } from "../grmcore/modules/areas.ts"
import { moduleRoutes } from "../grmcore/modules/routes.ts"
import config from "../grmlin.config.ts"
import { modulePages } from "./modules/routes.generated.ts"

const { modules } = config
const fromModules = (area: Parameters<typeof moduleRoutes>[1]) =>
  moduleRoutes(modulePages, area)

// Legal pages are files in content/legal; each becomes a route at the site root.
const legalSlugs = scanContent(config, process.cwd())
  .index.entries.filter((e) => e.collection === "legal")
  .map((e) => e.slug)

const website = modules.website
  ? [
      // Static at build (see react-router.config.ts → prerender).
      layout("routes/website/website-layout.tsx", [
        index("routes/website/website-home-page.tsx"),
        route("about", "routes/website/website-about-page.tsx"),
        route("pricing", "routes/website/website-pricing-page.tsx"),
        route("faq", "routes/website/website-faq-page.tsx"),
        route("contact", "routes/website/website-contact-page.tsx"),
        ...legalSlugs.map((slug) =>
          route(slug, "routes/website/website-legal-page.tsx", {
            id: `legal/${slug}`,
          })
        ),
        // Anything unmatched (client-side 404).
        route("*", "routes/website/website-not-found-page.tsx"),
      ]),
    ]
  : []

// Modules' public pages (blog, docs, …) at /<module>/…. Each brings its own
// frame with a _layout.tsx (the blog reuses the website's, the docs have theirs).
const publicModules = fromModules("public")

const app = modules.app
  ? [
      // Guest pages (client-rendered).
      layout("routes/auth/auth-layout.tsx", [
        route("login", "routes/auth/auth-login-page.tsx"),
        route("signup", "routes/auth/auth-signup-page.tsx"),
        route("forgot-password", "routes/auth/auth-forgot-password-page.tsx"),
        route("reset-password", "routes/auth/auth-reset-password-page.tsx"),
        route("verify-email", "routes/auth/auth-verify-email-page.tsx"),
        route("login/two-factor", "routes/auth/auth-two-factor-page.tsx"),
      ]),
      route("logout", "routes/auth/auth-logout-page.tsx"),

      // Spaces (tenants). /space opens your last one; /space/<slug>/… is
      // inside one, for its team. Modules add pages under "space" too.
      ...prefix("space", [
        index("routes/space/space-open-page.tsx"),
        route("new", "routes/space/space-new-page.tsx"),
      ]),
      ...prefix(PAGE_MOUNT.space, [
        layout("routes/space/space-layout.tsx", [
          index("routes/space/space-dashboard-page.tsx"),
          route("settings", "routes/space/space-settings-page.tsx"),
          ...fromModules("space"),
        ]),
      ]),
      // Old /app/… links (before spaces had URLs) → the same page in your space.
      route("app", "routes/space/space-legacy-redirect.tsx", {
        id: "legacy-app",
      }),
      route("app/*", "routes/space/space-legacy-redirect.tsx", {
        id: "legacy-app-path",
      }),
      // The signed-in person's own pages, in any space. Modules add theirs
      // at /account/<module>/….
      ...prefix(PAGE_MOUNT.account, [
        layout("routes/account/account-layout.tsx", [
          index("routes/account/account-profile-page.tsx"),
          route("security", "routes/account/account-security-page.tsx"),
          route("data", "routes/account/account-data-page.tsx"),
          route("spaces", "routes/account/account-spaces-page.tsx"),
          ...fromModules("account"),
        ]),
      ]),
      route("invite/:id", "routes/invite/invite-accept-page.tsx"),

      // The tenant's clients: a branded portal per space.
      ...prefix(PAGE_MOUNT.portal, [
        route("login", "routes/portal/portal-login-page.tsx"),
        layout("routes/portal/portal-layout.tsx", [
          index("routes/portal/portal-home-page.tsx"),
          ...fromModules("portal"),
        ]),
      ]),
    ]
  : []

// Grmlin Studio (/studio): the SaaS owner's side. Platform admins only.
// Business pages ship to production; the Project pages edit files through the
// dev server's /__grmlin/api, so they're left out of `react-router build`.
const isBuild = process.argv.includes("build")
const studio = modules.app
  ? [
      ...prefix(PAGE_MOUNT.studio, [
        route("login", "routes/studio/studio-login-page.tsx"),
        layout("routes/studio/studio-layout.tsx", [
          index("routes/studio/studio-home-page.tsx"),
          route("users", "routes/studio/studio-users-page.tsx"),
          route("tenants", "routes/studio/studio-tenants-page.tsx"),
          route("audit", "routes/studio/studio-audit-page.tsx"),
          route("api-keys", "routes/studio/studio-api-keys-page.tsx"),
          ...fromModules("studio"),
          ...(isBuild
            ? []
            : [
                route("project", "routes/studio/studio-project-page.tsx"),
                route("modules", "routes/studio/studio-modules-page.tsx"),
                route(
                  "credentials",
                  "routes/studio/studio-credentials-page.tsx"
                ),
                route("content", "routes/studio/studio-content-page.tsx"),
                route(
                  "content/edit",
                  "routes/studio/studio-content-edit-page.tsx"
                ),
                route("site", "routes/studio/studio-site-page.tsx"),
                route("database", "routes/studio/studio-database-page.tsx"),
                route("cron", "routes/studio/studio-cron-page.tsx"),
              ]),
        ]),
      ]),
    ]
  : []

// /api/* lives in grmcore/server/api/router.server.ts. In "ssr" mode it is mounted
// here; in "spa" mode it runs as functions (and via the Vite plugin in dev).
const api =
  config.mode === "ssr" ? [route("api/*", "routes/api/api-handler.ts")] : []

const seo = [
  route("robots.txt", "routes/seo/seo-robots.ts"),
  route("sitemap.xml", "routes/seo/seo-sitemap.ts"),
  // RSS for the blog and the changelog (one file, two URLs).
  route("blog/rss.xml", "routes/seo/seo-rss-feed.ts", { id: "seo-rss-blog" }),
  route("changelog/rss.xml", "routes/seo/seo-rss-feed.ts", {
    id: "seo-rss-changelog",
  }),
]

export default [
  ...website,
  ...publicModules,
  ...app,
  ...studio,
  ...api,
  ...seo,
] satisfies RouteConfig
