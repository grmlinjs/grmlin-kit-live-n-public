// Pastes a file from the registry into a docs page as a code block, so the code
// shown is always the code that ships. In MDX:
//
//   ```json doc-gen:file
//   { "file": "../../packages/registry/src/examples/button/button-primary.tsx",
//     "codeblock": { "lang": "tsx" } }
//   ```
//
// Paths are relative to apps/docs. Imports are rewritten to what an app sees
// after installing (`@/components/ui/button`, not `@/registry/nativewind/…`).
// (Adapted from fumadocs-docgen's file generator, MIT, Fuma Nama.)
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Code, Paragraph, Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { z } from 'zod';

const inputSchema = z.object({
  file: z.string(),
  /** Turn the file into a code block (`true`, or the language and meta to use). */
  codeblock: z
    .union([z.object({ lang: z.string().optional(), meta: z.string().optional() }), z.boolean()])
    .default(false),
});

export function remarkFileCode() {
  return (tree: Root) => {
    visit(tree, 'code', (node: Code, index, parent) => {
      if (
        node.lang !== 'json' ||
        !node.meta?.startsWith('doc-gen:file') ||
        !parent ||
        index === undefined
      )
        return;
      const { file, codeblock } = inputSchema.parse(JSON.parse(node.value));
      const path = resolve(process.cwd(), file);
      const value = fixImports(readFileSync(path, 'utf8'));
      const replacement: Code | Paragraph =
        codeblock === false
          ? { type: 'paragraph', children: [{ type: 'text', value }] }
          : {
              type: 'code',
              lang: (codeblock === true ? undefined : codeblock.lang) ?? path.split('.').pop(),
              meta: codeblock === true ? undefined : codeblock.meta,
              value,
            };
      parent.children.splice(index, 1, replacement);
    });
  };
}

function fixImports(value: string) {
  return value
    .replaceAll('@/registry/nativewind/', '@/')
    .replaceAll('@/registry/blocks/', '@/components/');
}
