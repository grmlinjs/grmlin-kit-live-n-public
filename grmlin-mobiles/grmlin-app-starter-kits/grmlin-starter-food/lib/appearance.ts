import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme } from 'nativewind';
import { useSyncExternalStore } from 'react';

// Light, Dark or System (follow the phone). Remembered between launches.
// theme-base.md 6.3.
export type Appearance = 'light' | 'dark' | 'system';

const KEY = 'grmlin.appearance';
let current: Appearance = 'system';
const listeners = new Set<() => void>();

function apply(value: Appearance) {
  current = value;
  colorScheme.set(value);
  listeners.forEach((l) => l());
}

/** Read the saved choice at launch (app/_layout.tsx). Never blocks the app. */
export async function loadAppearance() {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') apply(saved);
  } catch {
    // Storage unavailable: follow the phone.
  }
}

export function setAppearance(value: Appearance) {
  apply(value);
  AsyncStorage.setItem(KEY, value).catch(() => {});
}

export function useAppearance() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current
  );
}
