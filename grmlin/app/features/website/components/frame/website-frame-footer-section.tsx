// The bottom of every website page: a closing call to action (a dark band),
// then the footer: the brand block, a grid of link cells, a strip of social
// cells, the name as a giant wordmark, and a line with the copyright, the
// legal links and a light/dark switch.
import {
  Link,
  newTabProps,
} from "~/features/website/components/parts/website-parts-link-shims"

import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandX,
  IconBrandYoutube,
} from "@tabler/icons-react"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import {
  needsConsent,
  openCookieSettings,
} from "~/features/growth/components/growth-consent-banner"
import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { startLabel } from "~/features/website/components/frame/website-frame-header-nav"
import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { publicConfig, startLink } from "~/config/public"
import { siteConfig } from "~/config/site"
import { useTheme } from "~ui/shared/shared-theme-toggle"
import { Button } from "~ui/primitives/button"
import { cn } from "~ui/lib/utils"

type FooterLink = { name: string; href: string; reload?: boolean }

export function Footer() {
  const start = startLink()
  const { modules } = publicConfig
  const { projects } = siteConfig
  // The developer docs (a sister site), else the docs on this site.
  const docs = projects.docs || (modules.docs ? "/docs" : "")

  // The cells: the first spans the row; add or remove freely.
  const cells: FooterLink[] = [
    { name: "Features", href: "/#features" },
    ...(docs ? [{ name: "Docs", href: docs }] : []),
    { name: "Pricing", href: "/pricing" },
    ...(modules.blog ? [{ name: "Blog", href: "/blog" }] : []),
    ...(modules.changelog ? [{ name: "Changelog", href: "/changelog" }] : []),
    ...(projects.ui ? [{ name: "UI kit", href: projects.ui }] : []),
    ...(projects.reactNative
      ? [{ name: "React Native kit", href: projects.reactNative }]
      : []),
    ...(projects.freeKits
      ? [{ name: "Free starter kits", href: projects.freeKits, reload: true }]
      : []),
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ]

  // One coloured cell each (theme colours, so light and dark both work).
  const social = [
    {
      name: "GitHub",
      href: siteConfig.social.github,
      Icon: IconBrandGithub,
      tone: "bg-primary text-primary-foreground",
    },
    {
      name: "X",
      href: siteConfig.social.x,
      Icon: IconBrandX,
      tone: "bg-foreground text-background",
    },
    {
      name: "YouTube",
      href: siteConfig.social.youtube,
      Icon: IconBrandYoutube,
      tone: "bg-destructive text-white",
    },
    {
      name: "LinkedIn",
      href: siteConfig.social.linkedin,
      Icon: IconBrandLinkedin,
      tone: "bg-(--web-mark) text-black",
    },
  ].filter((item) => item.href)

  return (
    <footer>
      {/* Closing call to action. */}
      <Band glow innerClassName="py-24 lg:py-32">
        <h2 className="web-title-xl max-w-3xl">Start building today.</h2>
        <p className="mt-8 max-w-lg text-lg text-(--web-text)">
          {publicConfig.name} gives you the website, the app and the plumbing,
          so you can spend your time on the product.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button
            size="lg"
            render={<Link href={start.href} />}
            nativeButton={false}
          >
            {startLabel(start.kind)} <ArrowRight />
          </Button>
          {docs && (
            <Button
              size="lg"
              variant="outline"
              render={<Link href={docs} />}
              nativeButton={false}
            >
              Read the docs
            </Button>
          )}
        </div>
      </Band>

      <div className="web-container border-b border-b-(--web-line)">
        <div className="grid lg:grid-cols-[2fr_3fr]">
          {/* The brand block. */}
          <div className="web-pad space-y-6 py-10 max-lg:border-b max-lg:border-(--web-line) lg:border-r lg:border-(--web-line)">
            <Link
              href="/"
              className="web-brackets inline-flex px-4 py-3"
              aria-label={`${publicConfig.name} home`}
            >
              <SharedBrandLogo variant="full" />
            </Link>
            <p className="max-w-sm text-(--web-text)">
              {siteConfig.description}
            </p>
            {docs && (
              <Link
                href={docs}
                className="flex items-center justify-between gap-4 border border-(--web-line) px-4 py-3 transition-colors hover:bg-muted"
              >
                <span>
                  <span className="block text-sm text-muted-foreground">
                    For developers
                  </span>
                  <span className="font-display font-semibold">
                    Read the docs
                  </span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-(--web-primary-text)" />
              </Link>
            )}
          </div>

          {/* The link cells. */}
          <ul className="grid grid-cols-2 gap-px bg-(--web-line) sm:grid-cols-3">
            {cells.map((cell, i) => (
              <li
                key={cell.name}
                className={cn("flex min-w-0 bg-background", i === 0 && "col-span-full")}
              >
                <Link
                  href={cell.href}
                  reloadDocument={cell.reload}
                  className="web-label web-tile-link flex min-h-20 min-w-0 flex-1 items-center justify-between gap-3 px-4 text-(--web-primary-text) sm:px-5"
                >
                  <span className="truncate">{cell.name}</span>
                  {/^https?:/.test(cell.href) ? (
                    <ArrowUpRight className="size-4 shrink-0" />
                  ) : (
                    <ArrowRight className="size-4 shrink-0" />
                  )}
                </Link>
              </li>
            ))}
            {/* Empty cells so the last row ends cleanly (3 columns from sm). */}
            {Array.from({ length: (3 - ((cells.length - 1) % 3)) % 3 }, (_, i) => (
              <li key={`blank-${i}`} aria-hidden className="bg-background max-sm:hidden" />
            ))}
          </ul>
        </div>

        {/* Social cells. */}
        {social.length > 0 && (
          <ul
            className="grid border-t border-(--web-line)"
            style={{ gridTemplateColumns: `repeat(${social.length}, 1fr)` }}
          >
            {social.map(({ name, href, Icon, tone }) => (
              <li key={name} className="flex">
                <a
                  href={href}
                  {...newTabProps(href)}
                  className={cn(
                    "web-label flex flex-1 items-center gap-3 px-5 py-4 transition-opacity hover:opacity-85",
                    tone
                  )}
                >
                  <Icon className="size-5 shrink-0" />
                  <span className="max-sm:sr-only">{name}</span>
                </a>
              </li>
            ))}
          </ul>
        )}

        {/* The name, as big as it goes. */}
        <div
          aria-hidden
          className="web-pad overflow-hidden border-t border-(--web-line) py-8"
        >
          <p
            className="bg-linear-to-b from-primary to-(--web-mark) bg-clip-text text-center font-display leading-[0.8] font-bold tracking-tighter text-transparent uppercase select-none"
            style={{ fontSize: "clamp(4rem, 19vw, 15rem)" }}
          >
            {publicConfig.name}
          </p>
        </div>

        <div className="web-pad flex flex-wrap items-center justify-between gap-4 border-t border-(--web-line) py-5 font-mono text-xs tracking-wider uppercase">
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} {publicConfig.name}. MIT licensed.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {/* One legal link per file in content/legal (add yours here too). */}
            <Link href="/privacy" className="hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>
            {needsConsent && (
              <button
                type="button"
                onClick={openCookieSettings}
                className="uppercase hover:underline"
              >
                Cookies
              </button>
            )}
            <ThemeSwitch />
          </div>
        </div>
      </div>
    </footer>
  )
}

/** "Theme: light" in the bottom line: one click switches light and dark. */
function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex items-center gap-2 uppercase hover:underline"
    >
      Theme:
      <span className="size-2 bg-primary" aria-hidden />
      {theme}
    </button>
  )
}
