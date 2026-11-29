import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge must know Grmlin's size names (tailwind.config.js), or it
// reads `text-body` as a colour and drops it next to `text-muted-foreground`.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        { text: ['display', 'title', 'heading', 'subheading', 'body', 'callout', 'caption', 'micro'] },
      ],
      'font-family': [{ font: ['display'] }],
      rounded: [{ rounded: ['field', 'card', 'sheet'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
