import { MenuIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router"

import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { ThemeToggle } from "~ui/shared/shared-theme-toggle"
import { Button } from "~ui/primitives/button"
import { publicConfig } from "~/config/public"
import { SiteSearchButton } from "~/shared/shared-site-search-dialog"
import { DocsSidebar } from "./docs-sidebar-nav"

export function DocsHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  // Close the mobile menu once a link has navigated (see AppShell for why not onClick).
  useEffect(() => setMenuOpen(false), [pathname])

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-4 px-4 lg:px-8">
        <Link to="/" aria-label="Home" className="shrink-0">
          <SharedBrandLogo variant="full" />
        </Link>
        <span className="hidden text-sm text-muted-foreground sm:inline">
          /
        </span>
        <Link to="/docs" className="hidden text-sm font-medium sm:inline">
          Docs
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <SiteSearchButton className="max-sm:hidden" />
          <nav className="hidden items-center gap-1 text-sm lg:flex">
            {publicConfig.modules.blog && (
              <Button
                variant="ghost"
                render={<Link to="/blog" />}
                nativeButton={false}
              >
                Blog
              </Button>
            )}
            {publicConfig.modules.app && (
              <Button
                variant="ghost"
                render={<Link to="/login" />}
                nativeButton={false}
              >
                Login
              </Button>
            )}
          </nav>
          <ThemeToggle />
          <Button
            variant="outline"
            size="icon"
            className="size-9 lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open docs menu"
          >
            <MenuIcon className="size-4" />
          </Button>
        </div>
      </div>
      <SharedFullscreenDialog
        open={menuOpen}
        onOpenChange={setMenuOpen}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="docsMenu"
      >
        <div className="styled-scroll h-full overflow-y-auto pb-32">
          <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-6 sm:px-6">
            <SiteSearchButton className="w-full sm:w-full" />
            <DocsSidebar inDialog />
          </div>
        </div>
      </SharedFullscreenDialog>
    </header>
  )
}
