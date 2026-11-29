// A preference kept in a cookie (web or native preview, sign-in provider),
// shared live by every component that reads it.
import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

function read(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const hit = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : undefined;
}

export function useCookie(name: string, fallback: string) {
  const value = useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => read(name) ?? fallback,
    () => fallback
  );
  const set = useCallback(
    (next: string) => {
      document.cookie = `${name}=${encodeURIComponent(next)}; path=/; max-age=31536000; samesite=lax`;
      listeners.forEach((l) => l());
    },
    [name]
  );
  return [value, set] as const;
}
