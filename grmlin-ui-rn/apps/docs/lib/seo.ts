import type { MetaDescriptor } from 'react-router';

// One place for what every page tells Google and link previews: the title,
// the description, the page's one true address (canonical), the share card
// and structured data. A route's `meta` replaces the root's, so every route
// calls this rather than adding a tag or two of its own.

export const SITE_URL = 'https://react-native.grmlin.org';
export const SITE_NAME = 'Grmlin React Native';
const OG_IMAGE = `${SITE_URL}/og.png`; // 1200×630

type Seo = {
  title: string;
  description: string;
  /** The path on this site, e.g. "/docs/components/button". */
  path: string;
  /** Keep the page out of Google (pages for the preview app, the 404). */
  noindex?: boolean;
  /** Structured data (schema.org), added as JSON-LD. */
  jsonLd?: Record<string, unknown>[];
};

// Pages are served as folders (button/index.html), and Netlify answers
// /docs/components/button with a redirect to .../button/. Canonical tags and
// the sitemap name the address that answers 200; files (og.png) stay as they are.
const withSlash = (path: string) => (path === '/' || path.endsWith('/') || /\.[a-z0-9]+$/i.test(path) ? path : `${path}/`);

export const absolute = (path: string) => SITE_URL + withSlash(path);

export function seo({ title, description, path, noindex, jsonLd = [] }: Seo): MetaDescriptor[] {
  const url = absolute(path);
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url },
    ...(noindex ? [{ name: 'robots', content: 'noindex' }] : []),
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: OG_IMAGE },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: OG_IMAGE },
    ...jsonLd.map((data) => ({ 'script:ld+json': { '@context': 'https://schema.org', ...data } })),
  ];
}

/** Breadcrumbs as Google reads them: Home › Docs › Button. */
export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: absolute(item.path),
  })),
});
