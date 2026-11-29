// The home page's header, the same as grmlin.org's and the docs home's: the
// logo in corner brackets, link cells split by hairlines (capital green
// labels), an Explore menu of the Grmlin family, a search and theme cell, and
// the green call-to-action block in brackets. As wide as the home content.
// The pages inside the docs keep Fumadocs' own header.
import { Link as RouterLink } from 'react-router';
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { ArrowUpRight, ChevronDown, Menu } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const LINKS = [
  { label: 'Docs', href: '/docs/get-started/introduction' },
  { label: 'Components', href: '/docs/components/button' },
];

const EXPLORE = [
  { label: 'grmlin.org', href: 'https://grmlin.org', text: 'The website and the demo app' },
  { label: 'Grmlin docs', href: 'https://docs.grmlin.org', text: 'Set up, build and deploy' },
  { label: 'React Native kit', href: 'https://react-native.grmlin.org', text: 'The same look, for mobile apps' },
  { label: 'Free starter kits', href: 'https://grmlin.org/free-starter-kits', text: 'Apps, templates and UI kits, all free' },
  { label: 'GitHub', href: 'https://github.com/grmlinjs/grmlin-kit-live-n-public', text: 'The code' },
];

const cell = 'grm-label flex items-center border-l border-(--grm-line) px-5 text-(--grm-brand-text) transition-colors hover:bg-fd-accent';

export function GrmHomeHeader() {
  const [open, setOpen] = useState<'explore' | 'menu' | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // Close on Escape or a click elsewhere.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    const onDown = (e: PointerEvent) =>
      box.current && !box.current.contains(e.target as Node) && setOpen(null);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <header className="bg-fd-background/95 sticky top-0 z-40 border-b border-(--grm-line) backdrop-blur">
      <div ref={box} className="relative mx-auto w-full max-w-(--fd-layout-width) px-4">
        <div className="flex h-16 items-stretch border-x border-(--grm-line)">
          <RouterLink to="/" className="grm-brackets m-2 flex shrink-0 items-center gap-2 px-3" aria-label="Grmlin UI kit, home">
            <img src="/logo-light.png" alt="Grmlin" className="h-6 w-auto dark:hidden" />
            <img src="/logo-dark.png" alt="Grmlin" className="hidden h-6 w-auto dark:block" />
            <span className="grm-label bg-[oklch(0.723_0.219_149.579)] px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[oklch(0.16_0.015_160)]">
              UI
            </span>
          </RouterLink>

          <nav aria-label="Main" className="ml-auto flex items-stretch max-lg:hidden">
            <button
              type="button"
              aria-expanded={open === 'explore'}
              onClick={() => setOpen(open === 'explore' ? null : 'explore')}
              className={`${cell} gap-1.5 ${open === 'explore' ? '!bg-(--grm-ink) !text-fd-background' : ''}`}>
              Explore <ChevronDown className="size-4 shrink-0" />
            </button>
            {LINKS.map((l) => (
              <RouterLink key={l.href} to={l.href} className={cell}>
                {l.label}
              </RouterLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 border-l border-(--grm-line) px-3 max-lg:ml-auto">
            <SearchTrigger className="rounded-none" />
            <ThemeSwitch className="rounded-none max-sm:hidden" />
          </div>

          <div className="grm-brackets m-2 flex max-md:hidden">
            <RouterLink
              to="/docs/get-started/introduction"
              className="grm-label flex items-center bg-[oklch(0.723_0.219_149.579)] px-6 text-[oklch(0.16_0.015_160)] transition-colors hover:bg-[oklch(0.78_0.2_149.579)]">
              Get started
            </RouterLink>
          </div>

          <button
            type="button"
            aria-expanded={open === 'menu'}
            aria-label={open === 'menu' ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(open === 'menu' ? null : 'menu')}
            className="flex w-16 shrink-0 items-center justify-center border-l border-(--grm-line) lg:hidden">
            <Menu className="size-5" />
          </button>
        </div>

        {/* Explore (desktop) and the phone menu: a panel under the header. */}
        {open && (
          <div className="bg-fd-background absolute inset-x-4 top-full z-50 border-x border-b border-(--grm-line)">
            <ul className="grid gap-px bg-(--grm-line) sm:grid-cols-2 lg:grid-cols-4">
              {(open === 'menu' ? [...LINKS.map((l) => ({ ...l, text: '' })), ...EXPLORE] : EXPLORE).map(
                (item) => {
                  const external = /^https?:/.test(item.href);
                  return (
                    <li key={item.href} className="bg-fd-background flex">
                      <a
                        href={item.href}
                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        onClick={() => setOpen(null)}
                        className="flex flex-1 flex-col gap-1 px-5 py-4 transition-colors hover:bg-[oklch(0.723_0.219_149.579)] hover:text-[oklch(0.16_0.015_160)]">
                        <span className="flex items-center gap-1.5 font-semibold" style={{ fontFamily: 'var(--grm-display)' }}>
                          {item.label}
                          {external && <ArrowUpRight className="size-4 shrink-0" />}
                        </span>
                        {item.text && <span className="text-sm opacity-75">{item.text}</span>}
                      </a>
                    </li>
                  );
                }
              )}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
