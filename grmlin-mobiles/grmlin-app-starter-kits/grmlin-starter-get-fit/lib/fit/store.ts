import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { dayKey, latestWeight, putWeight } from '@/lib/fit/logic';
import { makeFood, makeGoal, makeHabitLog, makeSteps, makeWeights, SAMPLE_HABITS, SAMPLE_TARGETS } from '@/lib/fit/sample';
import type { Day, FoodEntry, Goal, Habit, HabitLog, MotivationMode, Targets, Unit, WeighIn, Words } from '@/lib/fit/types';
import { WORDS } from '@/lib/fit/words';

// ============================================================
// Everything Get Fit keeps, on this phone.
// ============================================================
// UI only: saved to the phone with AsyncStorage. For a real app, swap these
// functions for calls to your own server (one account per person) and keep
// the shapes in types.ts. The screens don't change.
// ============================================================

type State = {
  unit: Unit;
  goal: Goal;
  targets: Targets;
  habits: Habit[];
  habitLog: HabitLog;
  food: FoodEntry[];
  steps: Record<Day, number>;
  weights: WeighIn[];
  /** Her own words, added in Me → My words. The built-in ones are in words.ts. */
  ownWords: Words[];
  /** Words she kept with the heart on a pop-up. */
  saved: string[];
  motivation: MotivationMode;
};

const KEY = 'grmlin.getfit';
const fresh = (): State => {
  const today = dayKey();
  return {
    unit: 'kg',
    goal: makeGoal(today),
    targets: SAMPLE_TARGETS,
    habits: SAMPLE_HABITS,
    habitLog: makeHabitLog(today),
    food: makeFood(today),
    steps: makeSteps(today),
    weights: makeWeights(today),
    ownWords: [],
    saved: ['e1', 'h1'],
    motivation: 'sometimes',
  };
};

let state: State = fresh();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof change === 'function' ? change(state) : change) };
  listeners.forEach((l) => l());
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 300);
}

export async function loadFit() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...fresh(), ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // Unreadable storage: start from the sample.
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useFit = () => useSyncExternalStore(subscribe, () => state);
export const getFit = () => state;

/** Every message: the built-in ones and hers. */
export const allWords = (s: State = state) => [...WORDS, ...s.ownWords];

/** The days she logged anything: for the "showing up" streak. */
export function loggedDays(s: State) {
  const days = new Set<Day>();
  for (const per of Object.values(s.habitLog)) for (const [d, v] of Object.entries(per)) if (v > 0) days.add(d);
  for (const f of s.food) days.add(f.day);
  for (const w of s.weights) days.add(w.day);
  for (const [d, v] of Object.entries(s.steps)) if (v > 0) days.add(d);
  return days;
}

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

// ── Settings ──────────────────────────────────────────────────
export const setUnit = (unit: Unit) => set({ unit });
export const setGoal = (goal: Goal) => set({ goal });
export const setTargets = (targets: Targets) => set({ targets });
export const setMotivation = (motivation: MotivationMode) => set({ motivation });
export const resetFit = () => set(fresh());

// ── Habits ────────────────────────────────────────────────────
function setHabitValue(id: string, day: Day, value: number) {
  set((s) => ({ habitLog: { ...s.habitLog, [id]: { ...s.habitLog[id], [day]: Math.max(0, value) } } }));
}

/** Tick or untick a check habit; a count habit goes to full or back to none. */
export function toggleHabit(h: Habit, day: Day) {
  const v = state.habitLog[h.id]?.[day] ?? 0;
  setHabitValue(h.id, day, v >= h.target ? 0 : h.target);
}

/** One more (or less) glass of water. */
export function stepHabit(h: Habit, day: Day, by: 1 | -1) {
  const v = state.habitLog[h.id]?.[day] ?? 0;
  setHabitValue(h.id, day, Math.min(h.target * 2, v + by));
}

export function addHabit(h: Omit<Habit, 'id'>) {
  const id = uid('h');
  set((s) => ({ habits: [...s.habits, { ...h, id }], habitLog: { ...s.habitLog, [id]: {} } }));
  return id;
}

export const updateHabit = (h: Habit) => set((s) => ({ habits: s.habits.map((x) => (x.id === h.id ? h : x)) }));

export function removeHabit(id: string) {
  set((s) => {
    const { [id]: _gone, ...habitLog } = s.habitLog;
    return { habits: s.habits.filter((h) => h.id !== id), habitLog };
  });
}

// ── Food ──────────────────────────────────────────────────────
export const addFood = (f: Omit<FoodEntry, 'id'>) => set((s) => ({ food: [...s.food, { ...f, id: uid('f') }] }));
export const removeFood = (id: string) => set((s) => ({ food: s.food.filter((f) => f.id !== id) }));

// ── Steps and weight ──────────────────────────────────────────
export const setSteps = (day: Day, n: number) => set((s) => ({ steps: { ...s.steps, [day]: Math.max(0, Math.round(n)) } }));

/** Saves the day's weigh-in; gives back the one before, for the kind word after. */
export function logWeight(day: Day, w10: number) {
  const prev = latestWeight(state.weights.filter((w) => w.day !== day))?.w10 ?? null;
  set((s) => ({ weights: putWeight(s.weights, { day, w10 }) }));
  return prev;
}

export const removeWeight = (day: Day) => set((s) => ({ weights: s.weights.filter((w) => w.day !== day) }));

// ── Words ─────────────────────────────────────────────────────
export const toggleSaved = (id: string) =>
  set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] }));

export function addOwnWords(text: string, kind: Words['kind']) {
  const id = uid('o');
  set((s) => ({ ownWords: [...s.ownWords, { id, text: text.trim(), kind, own: true }], saved: [...s.saved, id] }));
}

export const removeOwnWords = (id: string) =>
  set((s) => ({ ownWords: s.ownWords.filter((w) => w.id !== id), saved: s.saved.filter((x) => x !== id) }));
