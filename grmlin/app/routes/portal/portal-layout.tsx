import { HomeIcon, LogOutIcon } from "lucide-react"
import { Form, Link, NavLink, Outlet } from "react-router"

import { ImpersonationBanner } from "~/shared/shared-impersonation-banner"
import { SharedLoading } from "~ui/shared/shared-loading"
import { Button } from "~ui/primitives/button"
import { requireClient } from "~/features/auth/auth-guards"
import { isTeamRole } from "~/features/auth/auth-permissions"
import { cn } from "~ui/lib/utils"
import { PAGE_MOUNT } from "~grmcore/modules/areas"
import { mergeNav, moduleNav } from "~grmcore/modules/nav"

import type { Route } from "./+types/portal-layout"

// The space's portal for guests (roles with portal: true). Guests land here; the tenant's team can preview it.
export async function clientLoader({
  request,
  params,
}: Route.ClientLoaderArgs) {
  const { session, membership } = await requireClient(request, params.slug)
  return {
    membership,
    user: { name: session.user.name, email: session.user.email },
    impersonatedBy:
      (session.session as { impersonatedBy?: string | null }).impersonatedBy ??
      null,
  }
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export const meta: Route.MetaFunction = () => [
  { name: "robots", content: "noindex" },
]

/** The portal's tabs: Home plus what modules add (module.ts → nav.portal). */
export function portalNav(membership: { slug: string; role: string }) {
  const base = `/${PAGE_MOUNT.portal.replace(":slug", membership.slug)}`
  return mergeNav(
    [
      { href: base, label: "Home", icon: HomeIcon, order: 0 },
      ...moduleNav("portal", base),
    ],
    membership.role
  )
}

export default function PortalLayout({ loaderData }: Route.ComponentProps) {
  const { membership, user } = loaderData
  const nav = portalNav(membership)
  return (
    <div className="min-h-svh bg-muted/30">
      {loaderData.impersonatedBy && <ImpersonationBanner name={user.name} />}
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
          {membership.logo ? (
            <img
              src={membership.logo}
              alt=""
              className="size-8 rounded-lg object-cover"
            />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
              {membership.name[0]?.toUpperCase()}
            </span>
          )}
          <span className="font-medium">{membership.name}</span>
          {isTeamRole(membership.role) && (
            <span className="ml-2 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
              Preview as team
            </span>
          )}
          <div className="ml-auto flex items-center gap-3">
            <Link
              to="/account"
              className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline"
            >
              {user.email}
            </Link>
            <Form method="post" action="/logout">
              <Button type="submit" variant="outline" size="sm">
                <LogOutIcon /> Log out
              </Button>
            </Form>
          </div>
        </div>
        {nav.length > 1 && (
          <nav
            aria-label="Portal"
            className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4"
          >
            {nav.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={!item.matchNested}
                className={({ isActive }) =>
                  cn(
                    "flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground",
                    isActive
                      ? "border-primary text-foreground"
                      : "border-transparent"
                  )
                }
              >
                <item.icon className="size-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <Outlet />
      </main>
    </div>
  )
}
