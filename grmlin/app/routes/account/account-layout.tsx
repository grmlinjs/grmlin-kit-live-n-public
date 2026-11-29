// /account/*: the signed-in person's own pages, whatever space they're in.
// Profile, security and spaces are here; modules add pages under
// app/modules/<id>/account/ (→ /account/<id>/…).
import { IconArrowLeft, IconBuildingStore } from "@tabler/icons-react"
import { Outlet, useRouteLoaderData } from "react-router"

import { ImpersonationBanner } from "~/shared/shared-impersonation-banner"
import { SharedLoading } from "~ui/shared/shared-loading"
import { AppShell } from "~/shell/shell-frame-layout"
import { ShellNavGroup, ShellSidebar } from "~/shell/shell-sidebar-nav"
import { accountNav } from "~/features/account/account-nav"
import { UserMenu } from "~/shell/shell-user-menu"
import { appSecondaryNav } from "~/features/space/space-nav"
import { lastSpace } from "~/features/space/space-current"
import type { SessionUser } from "~/features/space/space-types"
import {
  myWorkspaces,
  requireSession,
  type Membership,
} from "~/features/auth/auth-guards"
import { isTeamRole } from "~/features/auth/auth-permissions"
import { spacePath } from "~grmcore/modules/areas"
import { mergeNav, moduleNav } from "~grmcore/modules/nav"

import type { Route } from "./+types/account-layout"

export type AccountContext = {
  user: SessionUser
  spaces: Membership[]
  impersonatedBy: string | null
}

export const ACCOUNT_LAYOUT_ID = "routes/account/account-layout"

/** The person and their spaces, for any /account page. */
export function useAccount(): AccountContext {
  return useRouteLoaderData(ACCOUNT_LAYOUT_ID) as AccountContext
}

export async function clientLoader({
  request,
}: Route.ClientLoaderArgs): Promise<AccountContext> {
  const session = await requireSession(request)
  const { user } = session
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      emailVerified: user.emailVerified,
      twoFactorEnabled: Boolean(
        (user as { twoFactorEnabled?: boolean | null }).twoFactorEnabled
      ),
    },
    spaces: await myWorkspaces(),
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

// Core pages + what the enabled modules add (fixed per build).
const nav = mergeNav([...accountNav, ...moduleNav("account", "/account")])

export default function AccountLayout({ loaderData }: Route.ComponentProps) {
  const { user, spaces, impersonatedBy } = loaderData
  // "Back" goes to the space you came from, or your portal if you're a guest.
  const team = spaces.filter((s) => isTeamRole(s.role))
  const back = team.find((s) => s.slug === lastSpace(user.id)) ?? team[0]
  const backHref = back
    ? spacePath(back.slug)
    : spaces[0]
      ? `/portal/${spaces[0].slug}`
      : "/space"
  return (
    <>
      {impersonatedBy && <ImpersonationBanner name={user.name} />}
      <AppShell
        home={{ label: "Account", href: "/account" }}
        jump={[
          { label: "Account", items: nav },
          {
            label: "Spaces",
            items: spaces.map((s) => ({
              href: isTeamRole(s.role)
                ? spacePath(s.slug)
                : `/portal/${s.slug}`,
              label: s.name,
              icon: IconBuildingStore,
            })),
          },
          { label: "Open", items: appSecondaryNav },
        ]}
        sidebar={
          <ShellSidebar
            header={
              <div className="flex flex-col gap-0.5 px-2 group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-medium text-foreground">
                  Your account
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
            }
            footer={<UserMenu user={user} />}
          >
            <ShellNavGroup items={nav} />
            <ShellNavGroup
              className="pt-6"
              items={[
                {
                  href: backHref,
                  label: back ? `Back to ${back.name}` : "Back",
                  icon: IconArrowLeft,
                },
                ...appSecondaryNav,
              ]}
            />
          </ShellSidebar>
        }
      >
        <Outlet />
      </AppShell>
    </>
  )
}
