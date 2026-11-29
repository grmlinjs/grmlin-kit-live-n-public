import { CheckIcon, ChevronsUpDownIcon, PlusIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~ui/primitives/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "~ui/primitives/sidebar"
import type { AppContext } from "~/features/space/space-types"
import { roleLabel } from "~/features/auth/auth-permissions"
import { spacePath } from "~grmcore/modules/areas"

const initial = (name: string) => name.trim()[0]?.toUpperCase() ?? "?"

/** The workspace's logo, or its first letter on a coloured square. */
function WorkspaceMark({
  workspace,
  className,
}: {
  workspace: { name: string; logo: string | null }
  className: string
}) {
  return workspace.logo ? (
    <img
      src={workspace.logo}
      alt=""
      className={`${className} shrink-0 object-cover`}
    />
  ) : (
    <span
      className={`${className} flex shrink-0 items-center justify-center bg-primary font-semibold text-primary-foreground`}
    >
      {initial(workspace.name)}
    </span>
  )
}

/** Active workspace (tenant) + switching between the ones you're on the team of. */
export function WorkspaceSwitcher({ context }: { context: AppContext }) {
  const navigate = useNavigate()
  const { workspace, workspaces } = context
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                tooltip={workspace.name}
                className="data-open:bg-background data-open:shadow-lg"
              />
            }
          >
            <WorkspaceMark
              workspace={workspace}
              className="size-8 rounded-lg text-sm"
            />
            <span className="grid flex-1 text-left leading-tight">
              <span className="truncate text-sm font-medium text-foreground">
                {workspace.name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {roleLabel(workspace.role)}
              </span>
            </span>
            <ChevronsUpDownIcon className="ml-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--anchor-width) min-w-56"
            align="start"
            sideOffset={6}
          >
            {/* Base UI: a menu label must sit inside a group. */}
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                Spaces
              </DropdownMenuLabel>
              {workspaces.map((w) => (
                <DropdownMenuItem
                  key={w.id}
                  onClick={() => {
                    if (w.id !== workspace.id) navigate(spacePath(w.slug))
                  }}
                >
                  <WorkspaceMark
                    workspace={w}
                    className="size-6 rounded-md text-xs"
                  />
                  <span className="flex-1 truncate">{w.name}</span>
                  {w.id === workspace.id && <CheckIcon />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link to="/space/new" />}>
              <PlusIcon /> New space
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
