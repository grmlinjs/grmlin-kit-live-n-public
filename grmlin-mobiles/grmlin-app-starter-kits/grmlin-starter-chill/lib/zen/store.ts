import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { SESSIONS, type CategoryId } from '@/lib/zen/data';
import type { Done } from '@/lib/zen/stats';

// Your practice, kept on the phone: favourites, finished sessions (for the
// streak and totals), daily goal and onboarding answers. UI only: swap these
// functions for your server when you connect one.

export type HistoryItem = Done & { id: string; title: string; sessionId?: string };

type State = {
  signedIn: boolean;
  /** Onboarding is shown once, after creating an account. */
  onboarded: boolean;
  favorites: string[];
  history: HistoryItem[];
  dailyGoalMinutes: number;
  interests: CategoryId[];
  experience: 'new' | 'some' | 'regular' | null;
  language: string;
};

const KEY = 'grmlin.calm';

// A sample history: a session a day for the last 11 days, so the streak and
// totals have something to show.
function sampleHistory(now = Date.now()): HistoryItem[] {
  return Array.from({ length: 11 }, (_, i) => {
    const s = SESSIONS[i % SESSIONS.length]!;
    return {
      id: `h${i}`,
      sessionId: s.id,
      title: s.title,
      seconds: s.seconds,
      at: new Date(now - (i + 1) * 86_400_000).toISOString(),
    };
  });
}

const fresh = (): State => ({
  signedIn: true,
  onboarded: true,
  favorites: ['1', '4', '7', '9'],
  history: sampleHistory(),
  dailyGoalMinutes: 10,
  interests: ['sleep', 'focus'],
  experience: 'some',
  language: 'en',
});

let state: State = fresh();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof change === 'function' ? change(state) : change) };
  listeners.forEach((l) => l());
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 300);
}

export async function loadCalm() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...fresh(), ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // Unreadable storage: start from the sample.
  }
}

export function useCalm() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state
  );
}

export const signIn = () => set({ signedIn: true });
export const signOut = () => set({ signedIn: false });
/** A new account: start from a clean history, and show onboarding. */
export const signUp = () => set({ signedIn: true, onboarded: false, history: [], favorites: [] });

export function finishOnboarding(answers: { interests: CategoryId[]; experience: State['experience']; dailyGoalMinutes: number }) {
  set({ ...answers, onboarded: true });
}
export const skipOnboarding = () => set({ onboarded: true });

export const isFavorite = (s: State, id: string) => s.favorites.includes(id);
export const toggleFavorite = (id: string) =>
  set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [id, ...s.favorites] }));

export const setDailyGoal = (dailyGoalMinutes: number) => set({ dailyGoalMinutes });
export const setLanguage = (language: string) => set({ language });

/** A finished session or breathing exercise: counts towards streak and totals. */
export function recordSession(item: { title: string; seconds: number; sessionId?: string }) {
  if (item.seconds < 30) return; // too short to count
  set((s) => ({
    history: [{ ...item, id: `h${Date.now().toString(36)}`, at: new Date().toISOString() }, ...s.history],
  }));
}

export const resetCalm = () => set({ ...fresh(), signedIn: state.signedIn });
