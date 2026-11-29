// The website's top bar: the logo, Explore (the mega menu), a few direct
// links, then cells split by ink lines (search and theme, log in) and the
// green "Get started" block. Sticky. Phones and tablets get the same menu in
// the shared full-screen dialog.
import {
  Link,
  usePathname,
} from "~/features/website/components/parts/website-parts-link-shims"

import { ArrowUpRight } from "lucide-react"

import {
  MegaMenu,
  PhoneMenu,
} from "~/features/website/components/frame/website-frame-mega-menu"
import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { SiteSearchButton } from "~/shared/shared-site-search-dialog"
import { publicConfig, startLink } from "~/config/public"
import { siteConfig } from "~/config/site"
import { ThemeToggle } from "~ui/shared/shared-theme-toggle"

export function startLabel(kind: ReturnType<typeof startLink>["kind"]) {
  return kind === "waitlist"
    ? "Join the waitlist"
    : kind === "contact"
      ? "Get in touch"
      : "Get started"
}

export const Navbar = () => {
  const pathname = usePathname()
  const start = startLink()
  const search = publicConfig.modules.blog || publicConfig.modules.docs
  const docs = siteConfig.projects.docs

  const direct: { label: string; href: string; reload?: boolean }[] = [
    ...(siteConfig.projects.freeKits
      ? [{ label: "Free kits", href: siteConfig.projects.freeKits, reload: true }]
      : []),
    { label: "Pricing", href: "/pricing" },
    ...(publicConfig.modules.blog ? [{ label: "Blog", href: "/blog" }] : []),
    ...(docs ? [{ label: "Docs", href: docs }] : []),
  ]

  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="web-container relative flex h-(--web-header) items-stretch border-b border-b-(--web-line)">
        <Link
          href="/"
          className="web-brackets m-2 flex shrink-0 items-center px-4 md:px-5"
          aria-label={`${publicConfig.name} home`}
        >
          <SharedBrandLogo variant="full" />
        </Link>

        <nav
          aria-label="Main"
          className="ml-auto flex items-stretch border-l border-(--web-line) max-lg:hidden"
        >
          <MegaMenu />
          {direct.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              reloadDocument={item.reload}
              aria-current={pathname === item.href ? "page" : undefined}
              className="web-label flex items-center gap-1 border-l border-(--web-line) px-6 text-(--web-primary-text) transition-colors hover:bg-muted aria-[current=page]:underline aria-[current=page]:underline-offset-8"
            >
              {item.label}
              {/^https?:/.test(item.href) && (
                <ArrowUpRight
                  className="size-3.5 shrink-0"
                  aria-label="(opens a new tab)"
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 border-l border-(--web-line) px-3 max-lg:ml-auto">
          {/* ⌘K across the docs, blog and legal pages (content/). */}
          {search && <SiteSearchButton compact />}
          <ThemeToggle />
        </div>

        {publicConfig.modules.app && (
          <Link
            href="/login"
            className="web-label flex items-center border-l border-(--web-line) px-5 text-(--web-primary-text) transition-colors hover:bg-muted max-md:hidden"
          >
            Log in
          </Link>
        )}

        <div className="web-brackets m-2 flex max-md:hidden">
          <Link
            href={start.href}
            className="web-label flex items-center bg-primary px-6 text-primary-foreground transition-colors hover:bg-primary/85"
          >
            {startLabel(start.kind)}
          </Link>
        </div>

        <PhoneMenu startLabel={startLabel(start.kind)} />
      </div>
    </header>
  )
}
