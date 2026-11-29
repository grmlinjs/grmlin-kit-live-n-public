import { ChevronsUpDownIcon, LogOutIcon, UserRoundIcon } from "lucide-react"
import { Form, Link } from "react-router"

import { Avatar, AvatarFallback, AvatarImage } from "~ui/primitives/avatar"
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
import type { SessionUser } from "~/features/space/space-types"

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join("")

function UserBadge({ user }: { user: SessionUser }) {
  return (
    <>
      <Avatar className="size-8 rounded-lg">
        {user.image && <AvatarImage src={user.image} alt="" />}
        <AvatarFallback className="rounded-lg">
          {initials(user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium text-foreground">
          {user.name}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {user.email}
        </span>
      </div>
    </>
  )
}

export function UserMenu({ user }: { user: SessionUser }) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                tooltip={user.name}
                className="data-open:bg-background data-open:shadow-lg"
              />
            }
          >
            <UserBadge user={user} />
            <ChevronsUpDownIcon className="ml-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--anchor-width) min-w-56"
            side="top"
            align="start"
            sideOffset={6}
          >
            {/* Base UI: a menu label must sit inside a group. */}
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-2 font-normal">
                <UserBadge user={user} />
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link to="/account" />}>
              <UserRoundIcon />
              Account
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <Form method="post" action="/logout">
              <DropdownMenuItem
                nativeButton
                render={<button type="submit" className="w-full" />}
                variant="destructive"
              >
                <LogOutIcon />
                Log out
              </DropdownMenuItem>
            </Form>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
