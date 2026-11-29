import { ShellNavGroup, ShellSidebar } from "~/shell/shell-sidebar-nav"
import { publicConfig } from "~/config/public"
import { UserMenu } from "~/shell/shell-user-menu"
import { WorkspaceSwitcher } from "~/features/space/components/space-switcher-menu"
import { appSecondaryNav, spaceNav } from "~/features/space/space-nav"
import type { AppContext } from "~/features/space/space-types"
import { mergeNav, moduleNav } from "~grmcore/modules/nav"
import { spacePath } from "~grmcore/modules/areas"

/** The space's sidebar items: core pages plus what modules add, for this role. */
export const spaceSidebarNav = (context: AppContext) =>
  mergeNav(
    [
      ...spaceNav(context.workspace.slug),
      // What the enabled modules add (app/modules/<id>/module.ts → nav.space).
      ...moduleNav("space", spacePath(context.workspace.slug)),
    ],
    context.workspace.role
  )

export function AppSidebar({ context }: { context: AppContext }) {
  return (
    <ShellSidebar
      header={<WorkspaceSwitcher context={context} />}
      footer={<UserMenu user={context.user} />}
    >
      <ShellNavGroup items={spaceSidebarNav(context)} />
      <ShellNavGroup items={appSecondaryNav} className="pt-6" />
    </ShellSidebar>
  )
}
