import type { Day, FoodEntry, Goal, Habit, HabitLog, Macros, Meal, Unit, WeighIn, Words } from '@/lib/fit/types';

// Pure functions: no storage, no React. The tests import these directly.

// ── Days ──────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');

/** A local calendar day: 'YYYY-MM-DD'. */
export const dayKey = (d: Date = new Date()): Day => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Noon on that day, so adding days never trips over a clock change. */
export const dayDate = (day: Day) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y!, m! - 1, d!, 12);
};

export const addDays = (day: Day, n: number): Day => {
  const d = dayDate(day);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

export const daysBetween = (a: Day, b: Day) => Math.round((dayDate(b).getTime() - dayDate(a).getTime()) / 86_400_000);

/** The last `n` days, oldest first, ending on `end`. */
export const lastDays = (end: Day, n: number): Day[] => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));

export const shortDay = (day: Day) => dayDate(day).toLocaleDateString('en-GB', { weekday: 'short' });
export const niceDate = (day: Day) => dayDate(day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDate = (day: Day) => dayDate(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function greeting(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// ── Weight ────────────────────────────────────────────────────
const KG_PER_LB = 0.45359237;

/** 784 → "78.4 kg" or "172.8 lb". */
export function formatWeight(w10: number, unit: Unit, opts: { decimals?: number; suffix?: boolean } = {}) {
  const { decimals = 1, suffix = true } = opts;
  const v = unit === 'kg' ? w10 / 10 : w10 / 10 / KG_PER_LB;
  return `${v.toFixed(decimals)}${suffix ? ` ${unit}` : ''}`;
}

/** A change, always positive, for "lost 4.3 kg". */
export const formatChange = (d10: number, unit: Unit) => formatWeight(Math.abs(d10), unit);

/** What she typed → tenths of a kilo. Null if it isn't a sensible weight. */
export function parseWeight(text: string, unit: Unit): number | null {
  const n = Number(text.replace(',', '.').trim());
  if (!text.trim() || !Number.isFinite(n) || n <= 0) return null;
  const kg = unit === 'kg' ? n : n * KG_PER_LB;
  if (kg < 25 || kg > 350) return null;
  return Math.round(kg * 10);
}

export const sortWeights = (w: WeighIn[]) => [...w].sort((a, b) => a.day.localeCompare(b.day));
export const latestWeight = (w: WeighIn[]) => sortWeights(w).at(-1) ?? null;

/** Adds or replaces the day's weigh-in. */
export const putWeight = (w: WeighIn[], entry: WeighIn) => sortWeights([...w.filter((x) => x.day !== entry.day), entry]);

/**
 * Where she is against her goal. Lost and left are in tenths of a kilo;
 * percent is how much of the way she has come (0 to 100).
 */
export function goalProgress(goal: Goal, weights: WeighIn[]) {
  const now = latestWeight(weights)?.w10 ?? goal.startW10;
  const total = goal.startW10 - goal.goalW10;
  const lost = goal.startW10 - now;
  const left = Math.max(0, now - goal.goalW10);
  const percent = total > 0 ? Math.max(0, Math.min(100, Math.round((lost / total) * 100))) : 100;
  return { now, lost, left, percent, reached: now <= goal.goalW10 };
}

/** The average of the weigh-ins in the 7 days ending `end`. Null with none. */
export function weekAverage(weights: WeighIn[], end: Day) {
  const from = addDays(end, -6);
  const inWeek = weights.filter((w) => w.day >= from && w.day <= end);
  if (!inWeek.length) return null;
  return Math.round(inWeek.reduce((s, w) => s + w.w10, 0) / inWeek.length);
}

/**
 * This week's average against last week's: the honest picture, because one
 * weigh-in goes up and down with water, salt and sleep. Negative is down.
 */
export function weeklyChange(weights: WeighIn[], today: Day) {
  const now = weekAverage(weights, today);
  const before = weekAverage(weights, addDays(today, -7));
  return now === null || before === null ? null : now - before;
}

/** A kind word for a new weigh-in, whatever it says. */
export function weighInMessage(prev: number | null, next: number, unit: Unit) {
  if (prev === null) return 'First weigh-in done. This is where it starts.';
  const d = next - prev;
  if (d < 0) return `Down ${formatChange(d, unit)}. Keep doing what you're doing.`;
  if (d === 0) return 'Same as last time. Steady is good.';
  return "Up a little. Day to day it moves with water and sleep. The weekly trend is what counts.";
}

// ── Habits ────────────────────────────────────────────────────
export const habitValue = (log: HabitLog, id: string, day: Day) => log[id]?.[day] ?? 0;
export const habitDone = (h: Habit, log: HabitLog, day: Day) => habitValue(log, h.id, day) >= h.target;

/** Done and to do on a day. */
export function dayScore(habits: Habit[], log: HabitLog, day: Day) {
  const done = habits.filter((h) => habitDone(h, log, day)).length;
  return { done, total: habits.length, all: habits.length > 0 && done === habits.length };
}

/**
 * Days in a row the habit was done. Today counts once it's done, but an
 * unfinished today doesn't break the streak: the day isn't over yet.
 */
export function habitStreak(h: Habit, log: HabitLog, today: Day) {
  let day = habitDone(h, log, today) ? today : addDays(today, -1);
  let n = 0;
  while (habitDone(h, log, day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** The longest run ever, for "Best: 21 days". */
export function bestStreak(h: Habit, log: HabitLog) {
  const days = Object.keys(log[h.id] ?? {}).filter((d) => habitDone(h, log, d)).sort();
  let best = 0;
  let run = 0;
  let prev: Day | null = null;
  for (const d of days) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/** How often she did it over the last `n` days, as a percent. */
export function consistency(habits: Habit[], log: HabitLog, today: Day, n = 30) {
  if (!habits.length) return 0;
  const days = lastDays(today, n);
  const done = days.reduce((s, d) => s + dayScore(habits, log, d).done, 0);
  return Math.round((done / (habits.length * n)) * 100);
}

/**
 * Showing up: days in a row with anything logged (a habit, food, steps or a
 * weigh-in). The streak that matters on hard days: she doesn't need a perfect
 * day, only to show up. As with habits, today doesn't break it until it's over.
 */
export function showUpStreak(logged: Set<Day>, today: Day) {
  let day = logged.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (logged.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

// ── Food ──────────────────────────────────────────────────────
const ZERO: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

export function totals(entries: FoodEntry[]): Macros {
  return entries.reduce((t, e) => ({ kcal: t.kcal + e.kcal, protein: t.protein + e.protein, carbs: t.carbs + e.carbs, fat: t.fat + e.fat }), { ...ZERO });
}

export const foodOn = (food: FoodEntry[], day: Day) => food.filter((f) => f.day === day);
export const mealOf = (food: FoodEntry[], day: Day, meal: Meal) => food.filter((f) => f.day === day && f.meal === meal);

/** Calories from protein, carbs and fat (4, 4, 9 a gram). */
export const kcalFromMacros = (m: Omit<Macros, 'kcal'>) => Math.round(m.protein * 4 + m.carbs * 4 + m.fat * 9);

/** Share of the day's calories from each, as whole percents. */
export function macroSplit(m: Macros) {
  const p = m.protein * 4;
  const c = m.carbs * 4;
  const f = m.fat * 9;
  const sum = p + c + f;
  if (!sum) return { protein: 0, carbs: 0, fat: 0 };
  const protein = Math.round((p / sum) * 100);
  const carbs = Math.round((c / sum) * 100);
  return { protein, carbs, fat: 100 - protein - carbs };
}

/** The meal that fits the time of day, for a new entry. */
export function mealForHour(hour: number): Meal {
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 20) return 'dinner';
  return 'snack';
}

// ── Steps ─────────────────────────────────────────────────────
export const formatSteps = (n: number) => n.toLocaleString('en-GB');

/** Steps to distance, roughly: a woman's stride is about 0.7 m. */
export const stepsToKm = (n: number) => Math.round((n * 0.7) / 100) / 10;

// ── Words ─────────────────────────────────────────────────────
/**
 * A message to show. `rand` is 0 to 1 (Math.random in the app, fixed in tests).
 * Skips the one just shown so the same words don't come twice in a row.
 */
export function pickWords(words: Words[], kind: Words['kind'] | 'any', rand: number, lastId?: string | null): Words | null {
  let pool = words.filter((w) => (kind === 'any' ? w.kind !== 'win' : w.kind === kind));
  if (pool.length > 1 && lastId) pool = pool.filter((w) => w.id !== lastId);
  if (!pool.length) return null;
  return pool[Math.min(pool.length - 1, Math.floor(rand * pool.length))]!;
}

/** Today's words: the same all day, a new one tomorrow. */
export function wordsOfTheDay(words: Words[], day: Day) {
  const pool = words.filter((w) => w.kind === 'everyday');
  if (!pool.length) return null;
  const n = [...day].reduce((s, ch) => s + ch.charCodeAt(0) * 31, daysBetween('2020-01-01', day));
  return pool[n % pool.length]!;
}

/** How long between pop-ups while the app is open. */
export const MOTIVATION_EVERY = { off: 0, sometimes: 6 * 60_000, often: 2 * 60_000 } as const;
