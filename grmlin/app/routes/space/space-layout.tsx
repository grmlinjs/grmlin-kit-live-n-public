import { spacePath } from "~grmcore/modules/areas"
import { Outlet } from "react-router"

import { ImpersonationBanner } from "~/shared/shared-impersonation-banner"
import { SharedLoading } from "~ui/shared/shared-loading"
import { AppShell } from "~/shell/shell-frame-layout"
import { IconBuildingStore } from "@tabler/icons-react"

import {
  AppSidebar,
  spaceSidebarNav,
} from "~/features/space/components/space-sidebar-nav"
import { accountNav } from "~/features/account/account-nav"
import { isTeamRole } from "~/features/auth/auth-permissions"
import type { AppContext } from "~/features/space/space-types"
import { requireSpace } from "~/features/auth/auth-guards"

import type { Route } from "./+types/space-layout"

// Every /space/<slug>/* page sits under this guard: signed in and on that
// space's team. It runs in the browser in both modes. Pages read the result
// with useSpace() (app/features/space/space-current.ts).
export async function clientLoader({
  request,
  params,
}: Route.ClientLoaderArgs): Promise<AppContext> {
  const { session, workspace, workspaces } = await requireSpace(
    request,
    params.slug
  )
  const { user } = session
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      emailVerified: user.emailVerified,
    },
    workspace,
    workspaces,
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

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  const { workspace, workspaces } = loaderData
  const jump = [
    { label: workspace.name, items: spaceSidebarNav(loaderData) },
    {
      label: "Spaces",
      items: workspaces
        .filter((w) => w.id !== workspace.id)
        .map((w) => ({
          href: isTeamRole(w.role) ? spacePath(w.slug) : `/portal/${w.slug}`,
          label: w.name,
          icon: IconBuildingStore,
        })),
    },
    { label: "Account", items: accountNav },
  ]
  return (
    <>
      {loaderData.impersonatedBy && (
        <ImpersonationBanner name={loaderData.user.name} />
      )}
      <AppShell
        sidebar={<AppSidebar context={loaderData} />}
        jump={jump}
        home={{
          label: loaderData.workspace.name,
          href: spacePath(loaderData.workspace.slug),
        }}
      >
        <Outlet />
      </AppShell>
    </>
  )
}
