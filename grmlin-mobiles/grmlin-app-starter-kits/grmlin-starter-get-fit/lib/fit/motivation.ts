import { useSyncExternalStore } from 'react';

import { pickWords } from '@/lib/fit/logic';
import { allWords, getFit } from '@/lib/fit/store';
import type { Words } from '@/lib/fit/types';

// The pop-up over the app. Not saved: it's what is on screen right now.
// components/fit/motivation.tsx shows it; anything can call cheer().

type Popup = { words: Words; key: number } | null;

let popup: Popup = null;
let lastId: string | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/**
 * Pop up a message. `win` after she logs something, `hard` on a tough day,
 * `any` for now and then. Does nothing when she turned pop-ups off.
 * `delay` lets a sheet finish closing first.
 */
export function cheer(kind: Words['kind'] | 'any' = 'any', delay = 0) {
  if (getFit().motivation === 'off') return;
  const words = pickWords(allWords(), kind, Math.random(), lastId);
  if (!words) return;
  setTimeout(() => {
    lastId = words.id;
    popup = { words, key: Date.now() };
    emit();
  }, delay);
}

export function dismissCheer() {
  popup = null;
  emit();
}

export function usePopup() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => popup
  );
}
