// The shapes Get Fit keeps. Days are local calendar days, written
// 'YYYY-MM-DD', so "today" means her today wherever she is.

export type Day = string;

export type Unit = 'kg' | 'lb';

/** One weigh-in a day: a second one the same day replaces the first. */
export type WeighIn = { day: Day; /** Tenths of a kilo: 78.4 kg is 784. */ w10: number };

/** A habit is either done or not (a walk), or counted up to a target (8 glasses). */
export type Habit = {
  id: string;
  name: string;
  icon: HabitIcon;
  kind: 'check' | 'count';
  /** For a count habit: how many make it done. 1 for a check habit. */
  target: number;
  /** Shown under the name for a count habit: "glasses". */
  unit?: string;
};

export const HABIT_ICONS = ['water', 'walk', 'protein', 'sleep', 'stretch', 'veg', 'moon', 'heart', 'book', 'dumbbell'] as const;
export type HabitIcon = (typeof HABIT_ICONS)[number];

/** Per habit, per day: how many (1 for a ticked check habit). */
export type HabitLog = Record<string, Record<Day, number>>;

export const MEALS = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snacks' },
] as const;
export type Meal = (typeof MEALS)[number]['value'];

export type Macros = { kcal: number; protein: number; carbs: number; fat: number };

export type FoodEntry = Macros & { id: string; day: Day; meal: Meal; name: string };

export type Targets = Macros & { steps: number };

export type Goal = {
  startW10: number;
  goalW10: number;
  startDay: Day;
  /** Her reason, in her words. Shown on hard days. */
  why: string;
};

/**
 * A message from her side: "I deserve to be fit and healthy."
 * everyday: any time. hard: for a tough day. win: after she logs something.
 */
export type Words = { id: string; text: string; kind: 'everyday' | 'hard' | 'win'; own?: boolean };

/** How often a message pops up while the app is open. */
export type MotivationMode = 'off' | 'sometimes' | 'often';
