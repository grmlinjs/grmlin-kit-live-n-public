/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import {
  addDays,
  bestStreak,
  consistency,
  dayKey,
  dayScore,
  formatWeight,
  goalProgress,
  habitStreak,
  kcalFromMacros,
  macroSplit,
  parseWeight,
  pickWords,
  putWeight,
  showUpStreak,
  weeklyChange,
  weighInMessage,
  wordsOfTheDay,
} from '../lib/fit/logic';
import { makeFood, makeHabitLog, makeWeights, SAMPLE_HABITS } from '../lib/fit/sample';
import type { Habit, HabitLog } from '../lib/fit/types';
import { WORDS } from '../lib/fit/words';

const T = '2026-03-10';

describe('days', () => {
  it('adds days across a month end', () => {
    expect(addDays('2026-02-27', 3)).toBe('2026-03-02');
    expect(addDays(T, -10)).toBe('2026-02-28');
  });
  it('writes a local day', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('weight', () => {
  it('reads kilos and pounds into tenths of a kilo', () => {
    expect(parseWeight('78.4', 'kg')).toBe(784);
    expect(parseWeight('78,4', 'kg')).toBe(784);
    expect(parseWeight('172.8', 'lb')).toBe(784);
    expect(parseWeight('', 'kg')).toBeNull();
    expect(parseWeight('7', 'kg')).toBeNull();
  });
  it('shows in her unit', () => {
    expect(formatWeight(784, 'kg')).toBe('78.4 kg');
    expect(formatWeight(784, 'lb')).toBe('172.8 lb');
  });
  it('one weigh-in a day: the second replaces the first', () => {
    const w = putWeight([{ day: T, w10: 800 }], { day: T, w10: 795 });
    expect(w).toEqual([{ day: T, w10: 795 }]);
  });
  it('measures the way to the goal', () => {
    const goal = { startW10: 840, goalW10: 700, startDay: T, why: '' };
    const g = goalProgress(goal, [{ day: T, w10: 770 }]);
    expect(g).toMatchObject({ lost: 70, left: 70, percent: 50, reached: false });
    expect(goalProgress(goal, [{ day: T, w10: 690 }]).reached).toBe(true);
    expect(goalProgress(goal, [{ day: T, w10: 860 }]).percent).toBe(0);
  });
  it('compares this week with last week by the average', () => {
    const w = [
      { day: addDays(T, -10), w10: 800 },
      { day: addDays(T, -8), w10: 798 },
      { day: addDays(T, -3), w10: 794 },
      { day: T, w10: 792 },
    ];
    expect(weeklyChange(w, T)).toBe(-6);
    expect(weeklyChange([{ day: T, w10: 790 }], T)).toBeNull();
  });
  it('is kind whichever way it goes', () => {
    expect(weighInMessage(800, 795, 'kg')).toContain('Down 0.5 kg');
    expect(weighInMessage(795, 800, 'kg')).toContain('weekly trend');
    expect(weighInMessage(null, 800, 'kg')).toContain('First');
  });
});

describe('habits', () => {
  const walk: Habit = { id: 'a', name: 'Walk', icon: 'walk', kind: 'check', target: 1 };
  const water: Habit = { id: 'b', name: 'Water', icon: 'water', kind: 'count', target: 8 };
  const log: HabitLog = {
    a: { [addDays(T, -3)]: 1, [addDays(T, -2)]: 1, [addDays(T, -1)]: 1 },
    b: { [T]: 8, [addDays(T, -1)]: 5 },
  };

  it('an unfinished today does not break the streak', () => {
    expect(habitStreak(walk, log, T)).toBe(3);
  });
  it('a count habit is done only at its target', () => {
    expect(habitStreak(water, log, T)).toBe(1);
    expect(dayScore([walk, water], log, T)).toEqual({ done: 1, total: 2, all: false });
  });
  it('finds the best run', () => {
    const l: HabitLog = { a: { [addDays(T, -9)]: 1, [addDays(T, -5)]: 1, [addDays(T, -4)]: 1, [addDays(T, -3)]: 1 } };
    expect(bestStreak(walk, l)).toBe(3);
  });
  it('consistency over a window', () => {
    expect(consistency([walk], log, T, 4)).toBe(75);
    expect(consistency([], log, T)).toBe(0);
  });
  it('showing up counts any day with something logged', () => {
    const days = new Set([addDays(T, -2), addDays(T, -1)]);
    expect(showUpStreak(days, T)).toBe(2);
    days.add(T);
    expect(showUpStreak(days, T)).toBe(3);
    expect(showUpStreak(new Set([addDays(T, -3)]), T)).toBe(0);
  });
});

describe('food', () => {
  it('calories from macros, and the split', () => {
    expect(kcalFromMacros({ protein: 120, carbs: 160, fat: 60 })).toBe(1660);
    const s = macroSplit({ kcal: 0, protein: 120, carbs: 160, fat: 60 });
    expect(s.protein + s.carbs + s.fat).toBe(100);
    expect(macroSplit({ kcal: 0, protein: 0, carbs: 0, fat: 0 })).toEqual({ protein: 0, carbs: 0, fat: 0 });
  });
});

describe('words', () => {
  it('never shows the same words twice in a row', () => {
    const first = pickWords(WORDS, 'hard', 0)!;
    for (const r of [0, 0.3, 0.6, 0.99]) expect(pickWords(WORDS, 'hard', r, first.id)!.id).not.toBe(first.id);
  });
  it('"any" leaves out the win messages', () => {
    for (const r of [0, 0.25, 0.5, 0.75, 0.99]) expect(pickWords(WORDS, 'any', r)!.kind).not.toBe('win');
  });
  it('today\'s words stay the same all day', () => {
    expect(wordsOfTheDay(WORDS, T)!.id).toBe(wordsOfTheDay(WORDS, T)!.id);
    expect(wordsOfTheDay(WORDS, T)!.kind).toBe('everyday');
  });
  it('every message is in her voice', () => {
    for (const w of WORDS) expect(w.text).not.toMatch(/\byou\b|\byour\b/i);
  });
});

describe('sample', () => {
  it('is six weeks of progress ending before today', () => {
    const w = makeWeights(T);
    expect(w.every((x) => x.day < T)).toBe(true);
    expect(w[0]!.w10).toBeGreaterThan(w.at(-1)!.w10);
  });
  it('today is part done, so there is something to tick', () => {
    const s = dayScore(SAMPLE_HABITS, makeHabitLog(T), T);
    expect(s.done).toBeGreaterThan(0);
    expect(s.all).toBe(false);
    expect(makeFood(T).some((f) => f.day === T)).toBe(true);
  });
});
