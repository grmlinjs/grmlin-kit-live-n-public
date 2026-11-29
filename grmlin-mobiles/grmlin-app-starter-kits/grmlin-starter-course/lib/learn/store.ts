import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { courseById, lessonsOf, type CategoryId } from '@/lib/learn/data';

// Your learning, kept on the phone: enrolled courses and what you've finished,
// your saved lists, learning time, notifications and onboarding answers.
// UI only: swap these functions for your server when you connect one.

export type Enrolment = {
  enrolledAt: string;
  lessonsDone: string[];
  exercisesDone: string[];
  lastLessonId?: string;
};

export type SavedList = { id: string; name: string; courseIds: string[] };

export type NoteType = 'courses' | 'certificates' | 'reminders' | 'social';
export type Note = { id: string; type: NoteType; title: string; message: string; at: string; read: boolean };

type State = {
  signedIn: boolean;
  onboarded: boolean;
  username: string;
  interests: CategoryId[];
  enrolled: Record<string, Enrolment>;
  lists: SavedList[];
  /** Time spent in lessons, for analytics and the streak. */
  activity: { at: string; seconds: number }[];
  notes: Note[];
  notePrefs: Record<'newCourses' | 'updates' | 'reminders' | 'certificates' | 'offers', boolean>;
  language: string;
};

const KEY = 'grmlin.learn';
const DAY = 86_400_000;

function sample(now = Date.now()): Omit<State, 'signedIn' | 'onboarded'> {
  const ids = (courseId: string, count: number) => lessonsOf(courseById(courseId)!).slice(0, count).map((l) => l.id);
  const ago = (ms: number) => new Date(now - ms).toISOString();
  return {
    username: '@ada',
    interests: ['photo', 'code'],
    enrolled: {
      c1: { enrolledAt: ago(9 * DAY), lessonsDone: ids('c1', 5), exercisesDone: [], lastLessonId: ids('c1', 5).at(-1) },
      c3: { enrolledAt: ago(5 * DAY), lessonsDone: ids('c3', 2), exercisesDone: [] },
      c4: { enrolledAt: ago(20 * DAY), lessonsDone: ids('c4', 99), exercisesDone: courseById('c4')!.exercises.map((e) => e.id) },
      c8: { enrolledAt: ago(1 * DAY), lessonsDone: [], exercisesDone: [] },
    },
    lists: [
      { id: 'l1', name: 'Weekend projects', courseIds: ['c5', 'c9', 'c6'] },
      { id: 'l2', name: 'Career', courseIds: ['c3', 'c7', 'c2'] },
    ],
    activity: Array.from({ length: 6 }, (_, i) => ({ at: ago((i + 1) * DAY), seconds: 900 + i * 240 })),
    notes: [
      { id: 'n1', type: 'courses', title: 'Lesson complete', message: 'You finished “Importing and organising”.', at: ago(0.1 * DAY), read: false },
      { id: 'n2', type: 'certificates', title: 'Certificate earned', message: 'Copywriting that sells: well done!', at: ago(0.4 * DAY), read: false },
      { id: 'n3', type: 'reminders', title: 'Keep your streak', message: 'Ten minutes today keeps your 6-day streak going.', at: ago(1 * DAY), read: true },
      { id: 'n4', type: 'courses', title: 'New course', message: 'Songwriting by Aimee Dove is now available.', at: ago(2 * DAY), read: true },
      { id: 'n5', type: 'social', title: 'New review', message: 'Sam rated a course you took 5 stars.', at: ago(3 * DAY), read: true },
      { id: 'n6', type: 'reminders', title: 'Pick up where you left off', message: 'React Native from zero: “State and events” is next.', at: ago(4 * DAY), read: true },
    ],
    notePrefs: { newCourses: true, updates: true, reminders: true, certificates: true, offers: false },
    language: 'en',
  };
}

const fresh = (): State => ({ signedIn: true, onboarded: true, ...sample() });

let state: State = fresh();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof change === 'function' ? change(state) : change) };
  listeners.forEach((l) => l());
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 300);
}

export async function loadLearn() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...fresh(), ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // Unreadable storage: start from the sample.
  }
}

export function useLearn() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state
  );
}

// ── Session ───────────────────────────────────────────────────
export const signIn = () => set({ signedIn: true });
export const signOut = () => set({ signedIn: false });
/** A new account: nothing enrolled yet, and onboarding first. */
export const signUp = () => set({ signedIn: true, onboarded: false, enrolled: {}, activity: [], lists: [] });
export function finishOnboarding(a: { username: string; interests: CategoryId[] }) {
  set({ ...a, onboarded: true });
}
export const skipOnboarding = () => set({ onboarded: true });

// ── Courses ───────────────────────────────────────────────────
export const enrol = (courseId: string) =>
  set((s) => ({
    enrolled: s.enrolled[courseId]
      ? s.enrolled
      : { ...s.enrolled, [courseId]: { enrolledAt: new Date().toISOString(), lessonsDone: [], exercisesDone: [] } },
  }));

export const leaveCourse = (courseId: string) =>
  set((s) => {
    const { [courseId]: _, ...rest } = s.enrolled;
    return { enrolled: rest };
  });

function updateEnrolment(courseId: string, fn: (e: Enrolment) => Enrolment) {
  set((s) => {
    const e = s.enrolled[courseId] ?? { enrolledAt: new Date().toISOString(), lessonsDone: [], exercisesDone: [] };
    return { enrolled: { ...s.enrolled, [courseId]: fn(e) } };
  });
}

/** A lesson watched to the end (or marked done). Adds the time to your activity. */
export function finishLesson(courseId: string, lessonId: string, seconds: number) {
  updateEnrolment(courseId, (e) => ({
    ...e,
    lastLessonId: lessonId,
    lessonsDone: e.lessonsDone.includes(lessonId) ? e.lessonsDone : [...e.lessonsDone, lessonId],
  }));
  set((s) => ({ activity: [{ at: new Date().toISOString(), seconds }, ...s.activity] }));
}

export const setLessonDone = (courseId: string, lessonId: string, done: boolean) =>
  updateEnrolment(courseId, (e) => ({
    ...e,
    lessonsDone: done ? [...new Set([...e.lessonsDone, lessonId])] : e.lessonsDone.filter((x) => x !== lessonId),
  }));

export const setUnitDone = (courseId: string, lessonIds: string[], done: boolean) =>
  updateEnrolment(courseId, (e) => ({
    ...e,
    lessonsDone: done ? [...new Set([...e.lessonsDone, ...lessonIds])] : e.lessonsDone.filter((x) => !lessonIds.includes(x)),
  }));

export const setExerciseDone = (courseId: string, exerciseId: string, done: boolean) =>
  updateEnrolment(courseId, (e) => ({
    ...e,
    exercisesDone: done ? [...new Set([...e.exercisesDone, exerciseId])] : e.exercisesDone.filter((x) => x !== exerciseId),
  }));

// ── Saved lists ───────────────────────────────────────────────
export function createList(name: string, courseId?: string) {
  const id = `l${Date.now().toString(36)}`;
  set((s) => ({ lists: [...s.lists, { id, name: name.trim(), courseIds: courseId ? [courseId] : [] }] }));
  return id;
}
export const deleteList = (id: string) => set((s) => ({ lists: s.lists.filter((l) => l.id !== id) }));
export const renameList = (id: string, name: string) =>
  set((s) => ({ lists: s.lists.map((l) => (l.id === id ? { ...l, name: name.trim() } : l)) }));
export const toggleInList = (listId: string, courseId: string) =>
  set((s) => ({
    lists: s.lists.map((l) =>
      l.id !== listId ? l : { ...l, courseIds: l.courseIds.includes(courseId) ? l.courseIds.filter((c) => c !== courseId) : [courseId, ...l.courseIds] }
    ),
  }));
export const isSaved = (s: State, courseId: string) => s.lists.some((l) => l.courseIds.includes(courseId));

// ── Notifications and preferences ─────────────────────────────
export const markNoteRead = (id: string) => set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
export const markAllNotesRead = () => set((s) => ({ notes: s.notes.map((n) => ({ ...n, read: true })) }));
export const setNotePref = (k: keyof State['notePrefs'], on: boolean) => set((s) => ({ notePrefs: { ...s.notePrefs, [k]: on } }));
export const setLanguage = (language: string) => set({ language });

export const resetLearn = () => set({ ...fresh(), signedIn: state.signedIn });
