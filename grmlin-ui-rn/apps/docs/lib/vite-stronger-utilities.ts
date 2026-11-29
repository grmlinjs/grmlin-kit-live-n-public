// react-native-web gives every View and Text its own default styles (display,
// border, flex…) in a stylesheet it adds at runtime, outside any CSS layer. A
// Tailwind 4 class lives in a layer, so it would always lose to those defaults.
// Tailwind 3 had `important: "html"` for this; Tailwind 4 doesn't, so this step
// does the same job: it lifts the utilities out of their layer and adds one
// class of weight to each rule (`:not(.rn-never)`), enough to win without
// !important (inline styles, like an animation's, still win as they should).
// A prefix like `html .x` would break nested selectors such as `:has(&)`.
import type { Plugin } from 'vite';

export function strongerUtilities(): Plugin {
  return {
    name: 'stronger-utilities',
    // No `enforce`: runs after Tailwind and Vite's CSS step, while the code is
    // still CSS (later, Vite wraps it in JavaScript).
    transform(code, id) {
      if (!/app\.css(\?|$)/.test(id) || !code.includes('@layer utilities')) return;
      return { code: liftUtilities(code), map: null };
    },
  };
}

/** Unwrap every `@layer utilities { … }` and add weight to its top-level selectors. */
export function liftUtilities(css: string): string {
  let out = '';
  let i = 0;
  const marker = '@layer utilities';
  while (true) {
    const start = css.indexOf(marker, i);
    if (start === -1) return out + css.slice(i);
    const open = css.indexOf('{', start);
    // `@layer utilities;` (a statement, no block): keep as is.
    const semi = css.indexOf(';', start);
    if (semi !== -1 && semi < open) {
      out += css.slice(i, semi + 1);
      i = semi + 1;
      continue;
    }
    let depth = 1;
    let j = open + 1;
    while (depth > 0 && j < css.length) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    out += css.slice(i, start) + prefixRules(css.slice(open + 1, j - 1));
    i = j;
  }
}

function prefixRules(block: string): string {
  let out = '';
  let k = 0;
  while (k < block.length) {
    const open = block.indexOf('{', k);
    if (open === -1) return out + block.slice(k);
    // A statement before the next block (`@property x;` never sits here, but be safe).
    const head = block.slice(k, open);
    let depth = 1;
    let j = open + 1;
    while (depth > 0 && j < block.length) {
      if (block[j] === '{') depth++;
      else if (block[j] === '}') depth--;
      j++;
    }
    const body = block.slice(open + 1, j - 1);
    const sel = head.trim();
    if (/^@(media|supports|container|layer)\b/.test(sel)) {
      out += `${head}{${prefixRules(body)}}`;
    } else if (sel.startsWith('@')) {
      out += `${head}{${body}}`;
    } else {
      out += `${head.slice(0, head.length - head.trimStart().length)}${prefixSelector(sel)} {${body}}`;
    }
    k = j;
  }
  return out;
}

/** A class nothing has: `:not(.rn-never)` adds one class of weight and matches the same elements. */
const BOOST = ':not(.rn-never)';

function prefixSelector(sel: string): string {
  return splitSelectors(sel)
    .map((s) => {
      const t = s.trim();
      // Before a pseudo-element (::before, ::placeholder, or the old :before), which must come last.
      // (A colon escaped with a backslash is part of a class name: `.before\:absolute`.)
      const pseudo = t.search(/(?<!\\)::|(?<![\\:]):(?:before|after|first-line|first-letter)\b/);
      return pseudo === -1 ? t + BOOST : t.slice(0, pseudo) + BOOST + t.slice(pseudo);
    })
    .join(', ');
}

/** Split a selector list on its top-level commas (not inside parentheses, not escaped: `\,`). */
function splitSelectors(sel: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (let k = 0; k < sel.length; k++) {
    const ch = sel[k];
    if (ch === '\\') {
      current += ch + (sel[k + 1] ?? '');
      k++;
      continue;
    }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += ch;
  }
  parts.push(current);
  return parts;
}
