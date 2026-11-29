import type { Config } from '@react-router/dev/config';
import { createGetUrl, getSlugs } from 'fumadocs-core/source';
import { glob, readdir } from 'node:fs/promises';

const docsUrl = createGetUrl('/docs');

/** .mdx names in a folder, without the extension. */
const names = async (dir: string) =>
  (await readdir(dir)).filter((f) => f.endsWith('.mdx')).map((f) => f.replace(/\.mdx$/, ''));

// A static site (no server): every page is prerendered to HTML at build time,
// then React Router takes over in the browser. Netlify serves build/client.
export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    const paths = [...getStaticPaths(), '/api/search', '/sitemap.xml', '/showcase/links'];
    for await (const entry of glob('**/*.{md,mdx}', { cwd: 'content/docs' })) {
      paths.push(docsUrl(getSlugs(entry)));
    }
    // The "Native" QR codes point at /showcase/links/<component>.
    const links = new Set([
      ...(await names('content/docs/components')),
      ...(await names('src/content/docs/showcase/links')),
    ]);
    for (const name of links) paths.push(`/showcase/links/${name}`);
    return paths;
  },
} satisfies Config;
