import { Footer } from '@docs/components/docs-page-parts';
import { InstallCommand } from '@docs/components/home/install-command';
import ComponentsGrid from '@docs/components/home/components-grid';
import { Link } from '@docs/components/link';
import { SkipNavigationButton } from '@docs/components/skip-navigation-button';
import { baseOptions } from '@docs/lib/layout.shared';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowRightIcon } from 'lucide-react';

import { GrmHomeHeader } from '@docs/components/home/grm-home-header';
import { StarterKitsSection } from '@docs/components/home/starter-kits-section';
import { SITE_URL, seo } from '@docs/lib/seo';

export function meta() {
  return seo({
    title: 'Grmlin React Native: free UI components for Expo',
    description:
      'Free, MIT-licensed React Native components for Expo and NativeWind: buttons, inputs, dialogs, tabs and 30 more, styled like shadcn/ui. Copy them into your app.',
    path: '/',
    jsonLd: [
      {
        '@type': 'SoftwareSourceCode',
        name: 'Grmlin React Native',
        description: 'Free React Native UI components for Expo and NativeWind, in the style of shadcn/ui.',
        url: SITE_URL,
        programmingLanguage: 'TypeScript',
        runtimePlatform: 'React Native',
        license: 'https://opensource.org/licenses/MIT',
        isAccessibleForFree: true,
        publisher: { '@type': 'Organization', name: 'Grmlin', url: 'https://grmlin.org' },
      },
    ],
  });
}

// Grmlin's home page for the React Native kit. The components wall below is
// unchanged: the header and the hero follow grmlin.org's design.
export default function Home() {
  return (
    <>
      <SkipNavigationButton />
      <HomeLayout {...baseOptions} nav={{ ...baseOptions.nav, enabled: false }} className="bg-fd-background">
        {/* grmlin.org's header, so every Grmlin home page has the same one. */}
        <GrmHomeHeader />
        <HomePage />
      </HomeLayout>
    </>
  );
}

function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <main
        id="nd-page"
        className="max-w-fd-container mx-auto flex w-full flex-1 flex-col items-center gap-4 pt-4 md:pt-0">
        {/* The same width as the header (Fumadocs' layout width and padding). */}
        <div className="mx-auto w-full max-w-(--fd-layout-width) px-4 pb-8 md:pb-12">
          <div className="grm-hero flex flex-col gap-12 border-t-0 px-5 py-12 md:px-10 md:py-16 lg:min-h-[34rem] lg:justify-between">
            <div className="space-y-8">
              <div className="flex flex-wrap items-center gap-5">
                <img src="/mascot.webp" alt="" width={64} height={64} className="size-14 md:size-16" />
                <a
                  href="https://grmlin.org"
                  className="flex items-stretch border border-[hsl(60_9%_90.4%/0.3)] text-sm">
                  <span className="grm-label flex items-center bg-[hsl(144.1_100%_39.4%)] px-3 text-[hsl(156_30%_9%)]">
                    Grmlin.js
                  </span>
                  <span className="flex items-center gap-2 px-3 py-1.5">
                    Part of Grmlin <ArrowRightIcon className="size-3.5 shrink-0" />
                  </span>
                </a>
              </div>
              <h1 className="grm-hero-title max-w-5xl text-balance">
                The React Native kit behind Grmlin.
              </h1>
            </div>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-md space-y-5">
                <p className="text-lg text-[hsl(60_9%_90.4%/0.78)]">
                  shadcn/ui for Expo and React Native, in Grmlin&apos;s colours. One set of
                  components for iOS, Android and the web, copied into your app so you own every
                  line.
                </p>
                <InstallCommand />
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/docs/components/accordion" className="grm-button primary">
                  Browse components <ArrowRightIcon className="size-4" />
                </Link>
                <Link href="/docs/installation" className="grm-button">
                  Get started
                </Link>
              </div>
            </div>
          </div>
        </div>
        {/* The free apps built with this kit, on grmlin.org. */}
        <StarterKitsSection />
        {/* The wall pads itself, so no padding here: its edges meet the header's. */}
        <div className="mx-auto w-full max-w-(--fd-layout-width) pb-12">
          <ComponentsGrid />
        </div>
      </main>
      <Footer url="/" />
    </div>
  );
}
