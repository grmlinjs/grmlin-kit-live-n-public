import { addDays, dayKey, lastDays } from '@/lib/fit/logic';
import type { Day, FoodEntry, Goal, Habit, HabitLog, Meal, Targets, WeighIn } from '@/lib/fit/types';

// Sample data: six weeks into her plan, so every screen has something to
// show. Made fresh from today's date, so "today" is always today.

/** A steady random number from a seed (the same sample every time). */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const SAMPLE_TARGETS: Targets = { kcal: 1700, protein: 120, carbs: 160, fat: 60, steps: 8000 };

export function makeGoal(today: Day = dayKey()): Goal {
  return { startW10: 842, goalW10: 700, startDay: addDays(today, -42), why: 'To feel strong and well again, and keep up with my kids at the park.' };
}

export const SAMPLE_HABITS: Habit[] = [
  { id: 'h1', name: 'Drink water', icon: 'water', kind: 'count', target: 8, unit: 'glasses' },
  { id: 'h2', name: 'Walk 30 minutes', icon: 'walk', kind: 'check', target: 1 },
  { id: 'h3', name: 'Protein with every meal', icon: 'protein', kind: 'check', target: 1 },
  { id: 'h4', name: 'Nothing after 8pm', icon: 'moon', kind: 'check', target: 1 },
  { id: 'h5', name: 'Stretch 10 minutes', icon: 'stretch', kind: 'check', target: 1 },
  { id: 'h6', name: 'In bed by 11', icon: 'sleep', kind: 'check', target: 1 },
];

/** Weigh-ins most mornings: down about half a kilo a week, with the usual ups and downs. */
export function makeWeights(today: Day = dayKey()): WeighIn[] {
  const r = rng(7);
  const out: WeighIn[] = [];
  for (let i = 42; i >= 1; i--) {
    if (r() < 0.25) continue; // not every day
    const trend = 842 - ((42 - i) / 42) * 44; // 84.2 → about 79.8
    out.push({ day: addDays(today, -i), w10: Math.round(trend + (r() - 0.5) * 8) });
  }
  return out;
}

/** Habits: mostly done, with a rough patch two weeks ago, as real life goes. */
export function makeHabitLog(today: Day = dayKey()): HabitLog {
  const r = rng(11);
  const log: HabitLog = {};
  const odds: Record<string, number> = { h1: 0.85, h2: 0.75, h3: 0.8, h4: 0.7, h5: 0.55, h6: 0.65 };
  for (const h of SAMPLE_HABITS) log[h.id] = {};
  for (let i = 40; i >= 1; i--) {
    const day = addDays(today, -i);
    const rough = i >= 13 && i <= 16;
    for (const h of SAMPLE_HABITS) {
      const hit = r() < (rough ? 0.25 : odds[h.id]!);
      if (h.kind === 'count') log[h.id]![day] = hit ? h.target : Math.floor(r() * h.target);
      else if (hit) log[h.id]![day] = 1;
    }
  }
  // Her last few days are solid, so the streaks have something to show.
  for (let i = 1; i <= 5; i++) {
    log.h1![addDays(today, -i)] = 8;
    log.h3![addDays(today, -i)] = 1;
  }
  // Today so far: four glasses, and protein at breakfast and lunch.
  log.h1![today] = 4;
  log.h3![today] = 1;
  return log;
}

export function makeSteps(today: Day = dayKey()): Record<Day, number> {
  const r = rng(3);
  const out: Record<Day, number> = {};
  for (const d of lastDays(addDays(today, -1), 28)) out[d] = Math.round((5200 + r() * 5600) / 10) * 10;
  out[today] = 4320;
  return out;
}

// Foods she eats a lot: the quick picks when she adds food.
export const COMMON_FOODS: Omit<FoodEntry, 'id' | 'day' | 'meal'>[] = [
  { name: 'Greek yoghurt and berries', kcal: 210, protein: 18, carbs: 22, fat: 5 },
  { name: 'Porridge with banana', kcal: 320, protein: 10, carbs: 58, fat: 6 },
  { name: 'Two boiled eggs', kcal: 150, protein: 13, carbs: 1, fat: 10 },
  { name: 'Wholemeal toast', kcal: 95, protein: 4, carbs: 16, fat: 1 },
  { name: 'Chicken salad', kcal: 380, protein: 35, carbs: 18, fat: 17 },
  { name: 'Tuna wrap', kcal: 410, protein: 30, carbs: 42, fat: 12 },
  { name: 'Lentil soup', kcal: 260, protein: 15, carbs: 38, fat: 4 },
  { name: 'Salmon, rice and greens', kcal: 520, protein: 36, carbs: 48, fat: 18 },
  { name: 'Chicken stir fry', kcal: 450, protein: 38, carbs: 40, fat: 13 },
  { name: 'Protein shake', kcal: 160, protein: 25, carbs: 6, fat: 3 },
  { name: 'Apple', kcal: 80, protein: 0, carbs: 21, fat: 0 },
  { name: 'Handful of almonds', kcal: 170, protein: 6, carbs: 6, fat: 15 },
  { name: 'Cottage cheese', kcal: 100, protein: 12, carbs: 4, fat: 4 },
  { name: 'Coffee with milk', kcal: 45, protein: 3, carbs: 4, fat: 2 },
];

const food = (name: string) => COMMON_FOODS.find((f) => f.name === name)!;

export function makeFood(today: Day = dayKey()): FoodEntry[] {
  let n = 0;
  const entry = (day: Day, meal: Meal, name: string): FoodEntry => ({ id: `s${++n}`, day, meal, ...food(name) });
  const out: FoodEntry[] = [
    entry(today, 'breakfast', 'Greek yoghurt and berries'),
    entry(today, 'breakfast', 'Coffee with milk'),
    entry(today, 'lunch', 'Chicken salad'),
  ];
  const days: [Meal, string][][] = [
    [['breakfast', 'Porridge with banana'], ['lunch', 'Tuna wrap'], ['snack', 'Apple'], ['dinner', 'Salmon, rice and greens']],
    [['breakfast', 'Two boiled eggs'], ['breakfast', 'Wholemeal toast'], ['lunch', 'Lentil soup'], ['snack', 'Protein shake'], ['dinner', 'Chicken stir fry']],
    [['breakfast', 'Greek yoghurt and berries'], ['lunch', 'Chicken salad'], ['snack', 'Handful of almonds'], ['dinner', 'Salmon, rice and greens']],
  ];
  days.forEach((meals, i) => meals.forEach(([meal, name]) => out.push(entry(addDays(today, -(i + 1)), meal, name))));
  return out;
}
