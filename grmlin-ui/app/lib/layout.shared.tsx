import { config } from "@/config";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

/**
 * Shared layout configurations
 *
 * you can customise layouts individually from:
 * Home Layout: app/(home)/layout.tsx
 * Docs Layout: app/docs/layout.tsx
 */
export const baseOptions: BaseLayoutProps = {
  nav: {
    title: (
      <div className="grm-brackets flex w-fit shrink-0 items-center gap-2 px-2.5 py-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-light.png" alt="Grmlin" className="h-6 w-auto dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-dark.png" alt="Grmlin" className="hidden h-6 w-auto dark:block" />
        <span className="grm-label bg-[oklch(0.723_0.219_149.579)] px-1.5 py-0.5 text-xs font-semibold text-[oklch(0.16_0.015_160)]">
          UI
        </span>
      </div>
    ),
  },
  ...(config.githubUrl ? { githubUrl: config.githubUrl } : {}),
  // see https://fumadocs.dev/docs/ui/navigation/links
  links: [
    {
      type: "menu",
      text: "Explore",
      items: [
        { text: "grmlin.org", url: "https://grmlin.org", external: true, description: "The website and the demo app" },
        { text: "Grmlin docs", url: "https://docs.grmlin.org", external: true, description: "Set up, build and deploy" },
        { text: "React Native kit", url: "https://react-native.grmlin.org", external: true, description: "The same look, for mobile apps" },
        { text: "Free starter kits", url: "https://grmlin.org/free-starter-kits", external: true, description: "Apps, templates and UI kits, all free" },
        { text: "GitHub", url: "https://github.com/grmlinjs/grmlin-kit-live-n-public", external: true, description: "The code" },
      ],
    },
  ],
};
