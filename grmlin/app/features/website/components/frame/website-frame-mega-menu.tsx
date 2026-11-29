// The website's mega menu: everything on the site and its sister sites, in
// groups. One list (`menuGroups()`) feeds the desktop panel (MegaMenuPanel,
// opened from the header) and the phone menu (PhoneMenu, the shared
// full-screen dialog). Edit the groups here; a link whose module or sister
// site is switched off drops out by itself.
import { useEffect, useRef, useState } from "react"

import {
  Link,
  usePathname,
} from "~/features/website/components/parts/website-parts-link-shims"

import { ArrowUpRight, ChevronDown, Menu } from "lucide-react"

import { publicConfig, startLink } from "~/config/public"
import { siteConfig } from "~/config/site"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { Button } from "~ui/primitives/button"
import { cn } from "~ui/lib/utils"

export type MenuLink = {
  label: string
  href: string
  text?: string
  /** A page another site serves on this domain: load it whole. */
  reload?: boolean
}
export type MenuGroup = { title: string; links: MenuLink[] }

const on = <T,>(cond: unknown, item: T): T[] => (cond ? [item] : [])

/** The menu's groups, built from the modules and sister sites that are on. */
export function menuGroups(): MenuGroup[] {
  const { modules } = publicConfig
  const { projects, social } = siteConfig
  return [
    {
      title: "Product",
      links: [
        {
          label: "Features",
          href: "/#features",
          text: "What you get on day one",
        },
        {
          label: "What's inside",
          href: "/#inside",
          text: "Every part, wired together",
        },
        { label: "Pricing", href: "/pricing", text: "Free and open source" },
        ...on(modules.changelog, {
          label: "Changelog",
          href: "/changelog",
          text: "What's new, newest first",
        }),
        { label: "FAQ", href: "/faq" },
      ],
    },
    {
      title: "See it working",
      links: [
        ...on(modules.docs, {
          label: "Example docs",
          href: "/docs",
          text: "The docs your customers read, built in",
        }),
        ...on(modules.blog, {
          label: "Blog",
          href: "/blog",
          text: "Notes on building and shipping",
        }),
        ...on(modules.app, {
          label: "Try the app",
          href: "/signup",
          text: "Sign up and look around",
        }),
        ...on(modules.waitlist, { label: "Waitlist", href: "/waitlist" }),
      ],
    },
    {
      title: "Developers",
      links: [
        ...on(projects.freeKits, {
          label: "Free starter kits",
          href: projects.freeKits,
          text: "Apps, templates and UI kits, all free",
          reload: true,
        }),
        ...on(projects.docs, {
          label: "Documentation",
          href: projects.docs,
          text: "Set up, build and deploy",
        }),
        ...on(projects.ui, {
          label: "UI kit",
          href: projects.ui,
          text: "The components, for the web",
        }),
        ...on(projects.reactNative, {
          label: "React Native kit",
          href: projects.reactNative,
          text: "The same look, for mobile apps",
        }),
        ...on(social.github, { label: "GitHub", href: social.github }),
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ].filter((g) => g.links.length > 0)
}

const external = (href: string) => /^https?:/.test(href)

function MenuItem({ link, onPick }: { link: MenuLink; onPick: () => void }) {
  return (
    <Link
      href={link.href}
      reloadDocument={link.reload}
      onClick={onPick}
      className="web-tile-link group flex min-w-0 flex-col gap-1 px-4 py-3"
    >
      <span className="flex items-center gap-1.5 font-display font-semibold">
        <span className="truncate">{link.label}</span>
        {external(link.href) && (
          <ArrowUpRight
            className="size-4 shrink-0"
            aria-label="(opens a new tab)"
          />
        )}
      </span>
      {link.text && (
        <span className="text-sm text-(--web-text) group-hover:text-inherit group-focus-visible:text-inherit">
          {link.text}
        </span>
      )}
    </Link>
  )
}

/** The header button and the panel it opens under the header (desktop). */
export function MegaMenu() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const box = useRef<HTMLDivElement>(null)
  const groups = menuGroups()
  const docs = siteConfig.projects.docs

  // Close on a new page, Escape, or a click anywhere else.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const onDown = (e: PointerEvent) =>
      box.current && !box.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [open])

  return (
    <div ref={box} className="flex items-stretch">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="website-mega-menu"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "web-label flex items-center gap-1.5 px-6 text-(--web-primary-text) transition-colors hover:bg-muted",
          open && "bg-foreground text-background hover:bg-foreground"
        )}
      >
        Explore
        <ChevronDown
          className={cn(
            "size-4 shrink-0 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      <div
        id="website-mega-menu"
        hidden={!open}
        className="web-container absolute inset-x-0 top-full z-50 border-b border-(--web-line) bg-background"
      >
        <div className="web-pad grid gap-0 py-8 lg:grid-cols-[repeat(4,1fr)_1.1fr]">
          {groups.map((group) => (
            <nav
              key={group.title}
              aria-label={group.title}
              className="min-w-0 pr-4"
            >
              <p className="web-label mb-3 px-4 text-muted-foreground">
                {group.title}
              </p>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <MenuItem link={link} onPick={() => setOpen(false)} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          {docs && (
            <div className="web-dark web-glow flex flex-col justify-between gap-6 p-6">
              <div className="space-y-3">
                <p className="web-label text-muted-foreground">
                  For developers
                </p>
                <p className="font-display text-2xl leading-tight font-bold">
                  Build your SaaS with {publicConfig.name}
                </p>
                <p className="text-(--web-text)">
                  The main docs: from a fresh clone to your first paying
                  customer.
                </p>
              </div>
              <Button
                render={<Link href={docs} onClick={() => setOpen(false)} />}
                nativeButton={false}
              >
                Read the docs <ArrowUpRight />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Phones and tablets: the same groups in the shared full-screen dialog. */
export function PhoneMenu({ startLabel }: { startLabel: string }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])
  const start = startLink()

  return (
    <SharedFullscreenDialog
      open={open}
      onOpenChange={setOpen}
      historyKey="websiteMenu"
      triggerLabel="Open menu"
      triggerClassName="flex w-(--web-header) shrink-0 cursor-pointer items-center justify-center border-l border-(--web-line) lg:hidden"
      trigger={<Menu className="size-5" />}
    >
      {/* The dialog renders outside the page: .website brings the theme in. */}
      <div className="website -m-4 min-h-full space-y-8 p-6">
        {groups()}
        <div className="flex flex-wrap gap-3">
          <Button
            render={<Link href={start.href} onClick={() => setOpen(false)} />}
            nativeButton={false}
          >
            {startLabel}
          </Button>
          {publicConfig.modules.app && (
            <Button
              variant="outline"
              render={<Link href="/login" onClick={() => setOpen(false)} />}
              nativeButton={false}
            >
              Log in
            </Button>
          )}
        </div>
      </div>
    </SharedFullscreenDialog>
  )

  function groups() {
    return menuGroups().map((group) => (
      <nav key={group.title} aria-label={group.title}>
        <p className="web-label mb-2 text-muted-foreground">{group.title}</p>
        <ul className="web-tiles">
          {group.links.map((link) => (
            <li key={link.href}>
              <MenuItem link={link} onPick={() => setOpen(false)} />
            </li>
          ))}
        </ul>
      </nav>
    ))
  }
}
