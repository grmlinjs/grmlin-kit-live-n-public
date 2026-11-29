import { useSyncExternalStore } from 'react';

// Sample data: the app is UI only for now (theme-base.md 7). Replace this file
// with your own server's data; the screens read it through useProfile().

export type Device = { id: string; name: string; place: string; lastSeen: string; current?: boolean };

export type Profile = {
  name: string;
  email: string;
  photo: string | null;
  twoFactor: boolean;
  devices: Device[];
};

let profile: Profile = {
  name: 'Riley Carter',
  email: 'riley@example.com',
  photo: null,
  twoFactor: false,
  devices: [
    { id: 'd1', name: 'This phone', place: 'London', lastSeen: 'Now', current: true },
    { id: 'd2', name: 'Chrome on Mac', place: 'London', lastSeen: '2 days ago' },
    { id: 'd3', name: 'Safari on iPad', place: 'Bristol', lastSeen: 'Last month' },
  ],
};

const listeners = new Set<() => void>();

export function updateProfile(change: Partial<Profile>) {
  profile = { ...profile, ...change };
  listeners.forEach((l) => l());
}

export function useProfile() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => profile
  );
}

/** "Riley Carter" → "RC", for an avatar with no photo. */
export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}
