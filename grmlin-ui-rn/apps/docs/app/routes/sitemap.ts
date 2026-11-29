// /sitemap.xml: every page Google should know about, written once at build
// time (the site is static). The preview-app pages and the 404 stay out.
import { source } from '@docs/lib/source';
import { absolute } from '@docs/lib/seo';

export function loader() {
  const paths = ['/', ...source.getPages().map((page) => page.url)];
  const urls = paths.map((p) => `  <url><loc>${absolute(p)}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
