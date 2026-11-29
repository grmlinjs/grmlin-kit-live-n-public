/// <reference types="bun" />
// global.css (the classes) and lib/theme.ts (headers, tab bar, icons) must hold
// the same colours, or the tab bar and the screens drift apart.
// theme-base.md, rule 6.4.2. Run: bun test
import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../global.css', import.meta.url), 'utf8');
const ts = readFileSync(new URL('../lib/theme.ts', import.meta.url), 'utf8');

const camel = (name: string) => name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

function cssBlock(selector: string) {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries(
    [...body.matchAll(/--([a-z-]+):\s*([^;]+);/g)]
      .filter(([, name]) => name !== 'radius')
      .map(([, name, value]) => [camel(name!), value!.trim()])
  );
}

function tsBlock(mode: 'light' | 'dark') {
  const start = ts.indexOf(`  ${mode}: {`);
  const body = ts.slice(start, ts.indexOf('  },', start));
  return Object.fromEntries(
    [...body.matchAll(/(\w+): 'hsl\(([^)]+)\)'/g)].map(([, name, value]) => [name!, value!])
  );
}

describe('theme', () => {
  for (const [mode, selector] of [
    ['light', ':root'],
    ['dark', '.dark:root'],
  ] as const) {
    it(`${mode}: global.css and lib/theme.ts match`, () => {
      const fromCss = cssBlock(selector);
      expect(Object.keys(fromCss).length).toBeGreaterThan(15);
      expect(tsBlock(mode)).toEqual(fromCss);
    });
  }
});
