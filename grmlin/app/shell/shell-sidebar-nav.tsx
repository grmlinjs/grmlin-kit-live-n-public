// ============================================================
// Building blocks for an AppShell sidebar
// ============================================================
//   <ShellSidebar header={…} footer={…}>
//     <ShellNavGroup items={nav} />
//     <ShellNavGroup label="Socials" items={socials} />
//   </ShellSidebar>
// ============================================================

import { MoonIcon, SunIcon } from "lucide-react"
import type { ReactNode } from "react"
import { NavLink, useLocation } from "react-router"

import { useTheme } from "~ui/shared/shared-theme-toggle"
import type { ShellNavItem } from "~/shell/shell-types"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "~ui/primitives/sidebar"
import { cn } from "~ui/lib/utils"

/** In the icon rail, sections drop to px-1 so a size-8 button fits the 2.5rem rail. */
export const railPadding = "group-data-[collapsible=icon]:px-1"

/** Quiet grey items; the active page is a small raised card (sidebar.tsx). */
export const shellItemClass = cn(
  "text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-accent hover:text-foreground [&_svg]:text-sidebar-foreground",
  "data-active:[&_svg]:text-foreground"
)

export function ShellSidebar({
  header,
  footer,
  children,
}: {
  /** Left of the collapse toggle (stacks above it in the rail). */
  header: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <Sidebar variant="sidebar" collapsible="icon" className="font-inter">
      {/* The collapse toggle lives in the shell's top bar (AppShell). */}
      <SidebarHeader className={cn("pt-3", railPadding)}>
        <div className="min-w-0">{header}</div>
      </SidebarHeader>
      <SidebarContent className="pt-3">{children}</SidebarContent>
      <SidebarFooter className={cn("gap-2 pb-3", railPadding)}>
        <SidebarThemeSwitch />
        {footer}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

/** Dark mode on/off. The whole row is the switch; in the icon rail, just the icon. */
export function SidebarThemeSwitch() {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === "dark"
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          role="switch"
          aria-checked={dark}
          tooltip={dark ? "Light mode" : "Dark mode"}
          onClick={toggleTheme}
          className={shellItemClass}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
          <span>Dark mode</span>
          {/* Looks like a switch; the row itself is the control. */}
          <span
            aria-hidden
            className={cn(
              "ml-auto inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent p-px transition-colors group-data-[collapsible=icon]:hidden",
              dark ? "bg-primary" : "bg-input"
            )}
          >
            <span
              className={cn(
                "block size-4 rounded-full transition-transform",
                dark
                  ? "translate-x-[calc(100%-2px)] bg-primary-foreground"
                  : "translate-x-0 bg-background"
              )}
            />
          </span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export function ShellNavGroup({
  label,
  items,
  className,
}: {
  label?: string
  items: ShellNavItem[]
  className?: string
}) {
  return (
    <SidebarGroup className={cn(railPadding, className)}>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {items.map((item) => (
            <SidebarMenuItem key={item.href}>
              <ShellNavLink item={item} />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

/** One sidebar link: tooltip in the rail, active state, mobile-dialog aware. */
export function ShellNavLink({
  item: { href, label, icon: Icon, external, matchNested },
  className,
}: {
  item: ShellNavItem
  className?: string
}) {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  if (external) {
    return (
      <SidebarMenuButton
        render={<a href={href} target="_blank" rel="noreferrer" />}
        tooltip={label}
        className={cn(shellItemClass, className)}
      >
        <Icon />
        <span>{label}</span>
      </SidebarMenuButton>
    )
  }

  const isActive =
    pathname === href || (!!matchNested && pathname.startsWith(`${href}/`))
  return (
    <SidebarMenuButton
      render={
        <NavLink
          to={href}
          end={!matchNested}
          // Mobile: replace the dialog's history entry (see AppShell).
          replace={isMobile}
          // Same page → no route change to close the dialog; close it directly.
          onClick={() => isMobile && href === pathname && setOpenMobile(false)}
        />
      }
      isActive={isActive}
      tooltip={label}
      className={cn(shellItemClass, className)}
    >
      <Icon />
      <span>{label}</span>
    </SidebarMenuButton>
  )
}
