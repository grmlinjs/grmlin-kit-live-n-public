// The search index, built once at build time into a static file (no server).
// The search dialog downloads it and searches in the browser.
import { createFromSource } from 'fumadocs-core/search/server';

import { source } from '@docs/lib/source';

const server = createFromSource(source, { language: 'english' });

export async function loader() {
  return server.staticGET();
}
