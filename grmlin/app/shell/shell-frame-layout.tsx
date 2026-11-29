// ============================================================
// AppShell — the sidebar layout every area of the app uses
// ============================================================
//   <AppShell sidebar={<MySidebar />}>{page}</AppShell>
//
//  - desktop: sidebar on the left with an edge, a slim top bar (collapse
//    toggle + Home › Page), content below; the sidebar collapses to a w-10
//    icon rail (top-bar toggle, the rail on the sidebar edge, or ⌘/Ctrl+B)
//  - ⌘/Ctrl+K: jump to any page of the area (`jump` groups, jump-menu.tsx)
//  - mobile: the sidebar opens in SharedFullscreenDialog (see ui/sidebar.tsx),
//    from a thumb-reach button bottom-right
//  - content scrolls inside the panel; it is reset to the top on navigation
// ============================================================

import { IconLayoutSidebarRightCollapse } from "@tabler/icons-react"
import { ChevronRightIcon } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { Link, useLocation, useNavigation } from "react-router"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "~ui/primitives/sidebar"
import { JumpMenu, type JumpGroup } from "~/shell/shell-jump-menu"
import { ShellTitleContext } from "~/shell/shell-title-header"
import { t } from "~ui/lib/i18n"
import { cn } from "~ui/lib/utils"

const shellVars = {
  "--sidebar-width": "14rem",
  "--sidebar-width-icon": "2.5rem",
} as CSSProperties

export function AppShell({
  sidebar,
  home,
  children,
  className,
  jump,
}: {
  sidebar: ReactNode
  /** ⌘K "Jump to…" groups (usually the sidebar's own lists). */
  jump?: JumpGroup[]
  /** The first breadcrumb: this area's home, e.g. the space or "Studio". */
  home: { label: string; href: string }
  children: ReactNode
  className?: string
}) {
  const { pathname } = useLocation()
  const scrollRef = useRef<HTMLElement>(null)
  const [title, setTitle] = useState<string | null>(null)
  // Pages load their data before they show: say so while that happens.
  const loading = useNavigation().state === "loading"

  // Content scrolls inside the panel, not the window, so ScrollRestoration
  // can't reset it — do it here on every page change.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <SidebarProvider
      className={cn("h-svh overflow-hidden font-inter antialiased", className)}
      style={shellVars}
    >
      <CloseMobileSidebarOnNavigate />
      {sidebar}
      <SidebarInset ref={scrollRef} className="overflow-y-auto">
        <NavigationProgress active={loading} />
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-sm">
          <SidebarTrigger className="hidden text-muted-foreground hover:text-foreground md:inline-flex" />
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5 text-[0.8125rem] font-medium"
          >
            <Link
              to={home.href}
              className="truncate text-muted-foreground transition-colors hover:text-foreground"
            >
              {home.label}
            </Link>
            {title && title !== home.label && (
              <>
                <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate text-foreground">{title}</span>
              </>
            )}
          </nav>
          {jump && <JumpMenu groups={jump} />}
        </header>
        <ShellTitleContext.Provider value={setTitle}>
          {/* The old page dims (after a beat, so fast loads don't flicker). */}
          <div
            className={cn(
              "transition-opacity duration-200",
              loading && "opacity-60 delay-150"
            )}
          >
            {children}
          </div>
        </ShellTitleContext.Provider>
      </SidebarInset>
      <MobileSidebarButton />
    </SidebarProvider>
  )
}

/**
 * The mobile sidebar is a dialog that pushed its own history entry, and nav
 * links navigate with `replace` (see ShellNavLink) so that entry becomes the new
 * page. The dialog closes once the route has actually changed — closing in
 * onClick would pop the entry (history.back()) mid-navigation and cancel it.
 */
function CloseMobileSidebarOnNavigate() {
  const { pathname } = useLocation()
  const { openMobile, setOpenMobile } = useSidebar()
  const openRef = useRef(openMobile)
  openRef.current = openMobile
  useEffect(() => {
    if (openRef.current) setOpenMobile(false)
  }, [pathname, setOpenMobile])
  return null
}

/** Thumb-reach opener for the mobile sidebar dialog (bottom-right, below md). */
function MobileSidebarButton() {
  const { setOpenMobile } = useSidebar()
  return (
    <button
      type="button"
      aria-label={t("common.openMenu")}
      onClick={() => setOpenMobile(true)}
      style={{ "--safe-offset-bottom": "1rem" } as CSSProperties}
      className="extend-touch-target fixed right-4 bottom-safe z-40 flex size-9 items-center justify-center rounded-full border border-border bg-background/70 shadow-sm backdrop-blur-sm md:hidden"
    >
      <IconLayoutSidebarRightCollapse className="size-4 text-muted-foreground" />
    </button>
  )
}

/** A thin bar along the top while the next page loads its data. */
function NavigationProgress({ active }: { active: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden transition-opacity duration-300",
        active ? "opacity-100 delay-100" : "opacity-0"
      )}
    >
      <div className="h-full w-1/3 animate-[grmlin-progress_1.1s_ease-in-out_infinite] rounded-full bg-primary" />
    </div>
  )
}
