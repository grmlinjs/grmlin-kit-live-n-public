// The docs pages: MDX files in content/docs, read by Fumadocs.
import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { icons } from 'lucide-react';
import { createElement } from 'react';

export const docs = defineDocs({
  dir: 'content/docs',
  docs: { async: true },
});

export const source = loader({
  source: docs.toFumadocsSource(),
  baseUrl: '/docs',
  icon(icon) {
    if (icon && icon in icons) return createElement(icons[icon as keyof typeof icons]);
  },
});
