import { NeighbourButtons, Footer, TableOfContentFooter } from '@docs/components/docs-page-parts';
import { SkipNavigationButton } from '@docs/components/skip-navigation-button';
import { baseOptions } from '@docs/lib/layout.shared';
import { getMDXComponents } from '@docs/lib/mdx-components';
import { docs, source } from '@docs/lib/source';
import type * as PageTree from 'fumadocs-core/page-tree';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/notebook/page';
import { use } from 'react';

import { breadcrumbs, seo } from '@docs/lib/seo';

import type { Route } from './+types/docs';

// Runs at build time for every page (they're all prerendered).
export async function loader({ params }: Route.LoaderArgs) {
  const slugs = (params['*'] ?? '').split('/').filter((v) => v.length > 0);
  const page = source.getPage(slugs);
  if (!page) throw new Response('Not found', { status: 404 });
  return {
    path: page.path,
    url: page.url,
    title: page.data.title,
    description: page.data.description ?? '',
    pageTree: await source.serializePageTree(source.getPageTree()),
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [];
  const { title, description, url } = loaderData;
  const isComponent = url.startsWith('/docs/components/');
  return seo({
    // Component pages lead with what people search: "React Native Button".
    title: isComponent ? `React Native ${title} component · Grmlin` : `${title} · Grmlin React Native`,
    description: description || `${title} in Grmlin React Native, the free shadcn/ui-style kit for Expo and React Native.`,
    path: url,
    jsonLd: [
      breadcrumbs([
        { name: 'Grmlin React Native', path: '/' },
        { name: 'Docs', path: '/docs' },
        ...(url === '/docs' ? [] : [{ name: title, path: url }]),
      ]),
    ],
  });
}

function Content({ path, url, tree }: { path: string; url: string; tree: PageTree.Root }) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);
  // Content loads lazily (one chunk per page).
  const { toc } = use(page.load());
  // `full: true` in a page's frontmatter gives it the whole width (no table of contents).
  const full = (page as unknown as { full?: boolean }).full;
  const Mdx = page.body;

  return (
    <DocsPage
      toc={toc}
      full={full}
      breadcrumb={{ enabled: false }}
      tableOfContent={{ footer: <TableOfContentFooter /> }}
      footer={{ component: <Footer tree={tree} url={url} /> }}>
      <DocsBody>
        <div className="flex items-center justify-between gap-2">
          <DocsTitle className="mb-0 font-semibold">{page.title}</DocsTitle>
          <NeighbourButtons tree={tree} url={url} />
        </div>
        <DocsDescription className="mt-2.5 mb-4 text-base">{page.description}</DocsDescription>
        <Mdx components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

export default function Page({ loaderData }: Route.ComponentProps) {
  const { path, url, pageTree } = useFumadocsLoader(loaderData);
  return (
    <>
      <SkipNavigationButton />
      <DocsLayout {...baseOptions} tree={pageTree} sidebar={{ className: '[&>div]:pt-3' }}>
        <Content path={path} url={url} tree={pageTree} />
      </DocsLayout>
    </>
  );
}
