/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { COURSES, duration, lessonsOf } from '../lib/learn/data';
import { courseProgress, learningStreak, lessonAfter, nextLesson, unitDone } from '../lib/learn/progress';
import { usernameProblem } from '../lib/learn/username';

const c1 = COURSES.find((c) => c.id === 'c1')!; // 3 units × 3 lessons
const ids = lessonsOf(c1).map((l) => l.id);

describe('course progress', () => {
  it('counts done lessons and rounds the percent', () => {
    expect(courseProgress(c1, [])).toEqual({ done: 0, total: 9, pct: 0 });
    expect(courseProgress(c1, ids.slice(0, 3))).toEqual({ done: 3, total: 9, pct: 33 });
    expect(courseProgress(c1, ids).pct).toBe(100);
  });
  it('ignores lessons from other courses', () => {
    expect(courseProgress(c1, ['not-a-lesson']).done).toBe(0);
  });
  it('the next lesson is the first not done, in order', () => {
    expect(nextLesson(c1, [])?.id).toBe(ids[0]);
    expect(nextLesson(c1, [ids[0]!, ids[2]!])?.id).toBe(ids[1]);
    expect(nextLesson(c1, ids)).toBeNull();
  });
  it('the lesson after crosses into the next unit, and ends', () => {
    expect(lessonAfter(c1, ids[2]!)?.id).toBe(ids[3]);
    expect(lessonAfter(c1, ids[8]!)).toBeNull();
  });
  it('a unit is done when all its lessons are', () => {
    const u = c1.units[0]!;
    expect(unitDone(u, u.lessons.slice(0, 2).map((l) => l.id))).toBe(false);
    expect(unitDone(u, u.lessons.map((l) => l.id))).toBe(true);
  });
});

describe('streak', () => {
  const now = new Date(2026, 10, 28, 15);
  const at = (d: number) => ({ at: new Date(2026, 10, d, 10).toISOString() });
  it('days in a row ending today or yesterday', () => {
    expect(learningStreak([at(28), at(27), at(26)], now)).toBe(3);
    expect(learningStreak([at(27), at(26)], now)).toBe(2);
    expect(learningStreak([at(26)], now)).toBe(0);
  });
});

describe('words', () => {
  it('durations read naturally', () => {
    expect(duration(540)).toBe('9 min');
    expect(duration(3725)).toBe('1h 2m');
  });
  it('usernames: 3 to 20, letters, numbers, dots, underscores', () => {
    expect(usernameProblem('@ada')).toBeNull();
    expect(usernameProblem('ab')).not.toBeNull();
    expect(usernameProblem('ada lovelace')).not.toBeNull();
    expect(usernameProblem('a'.repeat(21))).not.toBeNull();
  });
});
