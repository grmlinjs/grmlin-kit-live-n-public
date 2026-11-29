import { LogOutIcon } from "lucide-react"
import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { Form, Outlet } from "react-router"

import { SharedLoading } from "~ui/shared/shared-loading"
import { AppShell } from "~/shell/shell-frame-layout"
import { ShellNavGroup, ShellSidebar } from "~/shell/shell-sidebar-nav"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "~ui/primitives/sidebar"
import { Button } from "~ui/primitives/button"
import { Toaster } from "~ui/primitives/sonner"
import { requireAdmin } from "~/features/auth/auth-guards"
import {
  studioBusinessNav,
  studioLinks,
  studioProjectNav,
} from "~/features/studio/studio-nav"

import { PAGE_MOUNT } from "~grmcore/modules/areas"
import { mergeNav, moduleNav } from "~grmcore/modules/nav"

import type { Route } from "./+types/studio-layout"

// Business pages + the enabled modules' Studio pages (nav.studio, default order 50).
const businessNav = mergeNav([
  ...studioBusinessNav.map((item, i) => ({ ...item, order: i * 10 })),
  ...moduleNav("studio", `/${PAGE_MOUNT.studio}`),
])

// Grmlin Studio: the SaaS owner's side of the app. Platform admins only.
//  - Business (Overview, Users, Tenants): in production too, via /api/admin/*.
//  - Project (Setup, Modules, Credentials, …): dev server only; edits files.
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const session = await requireAdmin(request)
  return { admin: { name: session.user.name, email: session.user.email } }
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export const meta = () => [
  { title: "Grmlin Studio" },
  { name: "robots", content: "noindex" },
]

export default function StudioLayout({ loaderData }: Route.ComponentProps) {
  return (
    <AppShell
      home={{ label: "Studio", href: "/studio" }}
      jump={[
        { label: "Studio", items: businessNav },
        ...(import.meta.env.DEV
          ? [{ label: "Project · dev", items: studioProjectNav }]
          : []),
        { label: "Open", items: studioLinks },
      ]}
      sidebar={
        <ShellSidebar
          footer={
            <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
              <span className="min-w-0 flex-1 truncate">
                {loaderData.admin.email}
              </span>
              <Form method="post" action="/logout">
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Log out"
                >
                  <LogOutIcon />
                </Button>
              </Form>
            </div>
          }
          header={
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  className="hover:bg-transparent"
                  tooltip="Grmlin Studio"
                >
                  <SharedBrandLogo variant="icon" />
                  <span className="flex flex-col leading-tight">
                    <span className="font-medium text-foreground">
                      Grmlin Studio
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {import.meta.env.DEV ? "Business · dev" : "Business"}
                    </span>
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          }
        >
          <ShellNavGroup items={businessNav} />
          {import.meta.env.DEV && (
            <ShellNavGroup
              label="Project · dev"
              items={studioProjectNav}
              className="pt-6"
            />
          )}
          <ShellNavGroup label="Open" items={studioLinks} className="pt-6" />
        </ShellSidebar>
      }
    >
      <Outlet />
      <Toaster position="bottom-center" />
    </AppShell>
  )
}
