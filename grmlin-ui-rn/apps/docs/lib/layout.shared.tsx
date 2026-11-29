// What the home page and the docs share: the Grmlin logo with the kit's name.
import type { BaseLayoutProps, LinkItemType } from 'fumadocs-ui/layouts/shared';

/** Explore: the rest of the Grmlin family, in the header of every page. */
export const exploreLink: LinkItemType = {
  type: 'menu',
  text: 'Explore',
  items: [
    { text: 'grmlin.org', url: 'https://grmlin.org', external: true, description: 'The website and the demo app' },
    { text: 'Grmlin docs', url: 'https://docs.grmlin.org', external: true, description: 'Set up, build and deploy' },
    { text: 'UI kit', url: 'https://ui.grmlin.org', external: true, description: 'The components, for the web' },
    { text: 'Free starter kits', url: 'https://grmlin.org/free-starter-kits', external: true, description: 'Apps, templates and UI kits, all free' },
    { text: 'GitHub', url: 'https://github.com/grmlinjs/grmlin-kit-live-n-public', external: true, description: 'The code' },
  ],
};

export const baseOptions: BaseLayoutProps = {
  links: [exploreLink, { text: 'Starter kits', url: 'https://grmlin.org/react-native-starter-kits', external: true }],
  nav: {
    title: (
      <div className="grm-brackets -ml-px flex w-fit shrink-0 items-center gap-2 px-2.5 py-1.5">
        <img src="/logo-light.png" alt="Grmlin" className="h-6 w-auto dark:hidden" />
        <img src="/logo-dark.png" alt="Grmlin" className="hidden h-6 w-auto dark:block" />
        <span className="grm-label bg-[hsl(144.1_100%_39.4%)] px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[hsl(156_30%_9%)]">
          React Native
        </span>
      </div>
    ),
  },
};
