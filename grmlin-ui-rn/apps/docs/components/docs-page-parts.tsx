// The parts around every docs page: previous/next buttons, the footer with the
// credits, and the Grmlin card under the table of contents.
import { Link } from '@docs/components/link';
import { Button } from '@docs/components/ui/button';
import type * as PageTree from 'fumadocs-core/page-tree';
import { findNeighbour } from 'fumadocs-core/page-tree';
import { ArrowLeftIcon, ArrowRightIcon, ExternalLinkIcon } from 'lucide-react';

export function NeighbourButtons({ tree, url }: { tree: PageTree.Root; url: string }) {
  const neighbours = tree ? findNeighbour(tree, url) : {};

  const isManualInstallation = url === '/docs/installation/manual';

  return (
    <div className="flex items-center gap-2">
      {neighbours.previous || isManualInstallation ? (
        <Button variant="outline" size="icon" className="border-border/70 size-8" asChild>
          <Link href={neighbours.previous?.url || '/docs'}>
            <ArrowLeftIcon />
          </Link>
        </Button>
      ) : null}
      {neighbours.next || isManualInstallation ? (
        <Button variant="outline" size="icon" className="border-border/70 size-8" asChild>
          <Link href={neighbours.next?.url || '/docs/customization'}>
            <ArrowRightIcon />
          </Link>
        </Button>
      ) : null}
    </div>
  );
}

export function Footer({ tree, url }: { tree?: PageTree.Root; url: string }) {
  const neighbours = tree ? findNeighbour(tree, url) : {};

  const isManualInstallation = url === '/docs/installation/manual';

  return (
    <footer>
      <div className="flex h-16 w-full items-center justify-between gap-2">
        {neighbours.previous || isManualInstallation ? (
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="bg-fd-accent hover:bg-fd-accent/80 dark:hover:bg-fd-accent/80">
            <Link href={neighbours.previous?.url || '/docs'}>
              <ArrowLeftIcon />
              {neighbours.previous?.name || 'Introduction'}
            </Link>
          </Button>
        ) : (
          <div />
        )}
        {neighbours.next || isManualInstallation ? (
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="bg-fd-accent hover:bg-fd-accent/80 dark:hover:bg-fd-accent/80">
            <Link href={neighbours.next?.url || '/docs/customization'}>
              {neighbours.next?.name || 'Customization'}
              <ArrowRightIcon />
            </Link>
          </Button>
        ) : null}
      </div>
      <div className="flex h-20 items-center justify-between">
        <div className="text-fd-muted-foreground w-full px-4 text-center text-xs leading-loose text-balance lg:text-sm">
          Grmlin React Native, MIT licensed. Built on{' '}
          <a
            href="https://github.com/founded-labs/react-native-reusables"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4">
            React Native Reusables
          </a>{' '}
          by Founded Labs, bringing{' '}
          <a
            href="https://ui.shadcn.com"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4">
            shadcn/ui
          </a>{' '}
          to React Native. Part of{' '}
          <a href="https://docs.grmlin.org" className="underline underline-offset-4">
            Grmlin.js
          </a>
          .
        </div>
      </div>
    </footer>
  );
}

export function TableOfContentFooter() {
  return (
    <div className="bg-card dark:bg-fd-muted border-border/50 text-fd-foreground/80 group relative mt-12 flex flex-col gap-2 overflow-clip rounded-lg border p-6 text-sm">
      <div className="text-base leading-tight font-semibold text-balance group-hover:underline">
        Building a SaaS?
      </div>
      <div className="text-muted-foreground pb-2">
        Grmlin.js gives you the website, sign-in, billing and a back office, ready for this app.
      </div>
      <Button
        size="sm"
        className="from-primary to-primary/75 group-hover:to-primary/80 relative w-fit bg-transparent bg-gradient-to-br duration-150 group-hover:pr-8">
        Grmlin docs
        <ExternalLinkIcon className="absolute top-1/2 right-2 size-3.5 -translate-x-1 -translate-y-1/2 scale-y-0 opacity-0 duration-100 group-hover:translate-x-0 group-hover:scale-y-100 group-hover:opacity-100" />
      </Button>
      <a
        href="https://docs.grmlin.org"
        target="_blank"
        rel="noreferrer"
        className="absolute inset-0">
        <span className="sr-only">Open the Grmlin docs</span>
      </a>
    </div>
  );
}
