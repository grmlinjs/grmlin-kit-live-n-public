import { lessonsOf, type Course, type Unit } from '@/lib/learn/data';

// Progress from what you've finished (tests/learn.test.ts). Pure.

export function courseProgress(course: Course, lessonsDone: string[]) {
  const all = lessonsOf(course);
  const done = all.filter((l) => lessonsDone.includes(l.id)).length;
  return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
}

/** The first lesson not done yet, or null when the course is finished. */
export function nextLesson(course: Course, lessonsDone: string[]) {
  return lessonsOf(course).find((l) => !lessonsDone.includes(l.id)) ?? null;
}

export const unitDone = (unit: Unit, lessonsDone: string[]) => unit.lessons.every((l) => lessonsDone.includes(l.id));

/** The lesson after this one, across units; null at the end. */
export function lessonAfter(course: Course, lessonId: string) {
  const all = lessonsOf(course);
  const i = all.findIndex((l) => l.id === lessonId);
  return i >= 0 && i < all.length - 1 ? all[i + 1]! : null;
}

/** Days in a row with any learning, ending today (or yesterday). */
export function learningStreak(activity: { at: string }[], now = new Date()) {
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const days = new Set(activity.map((a) => key(new Date(a.at))));
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(key(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
