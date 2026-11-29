// The sample library. Replace with your own sessions (and real audio files).
// Durations are whole seconds.

export type CategoryId = 'sleep' | 'focus' | 'anxiety' | 'breathe' | 'body' | 'morning';

export type Category = {
  id: CategoryId;
  title: string;
  /** Two colours for the category's artwork (a soft gradient). */
  colors: [string, string];
  /** What sessions in it help with, shown on a session's page. */
  gains: [string, string, string];
};

export type Session = {
  id: string;
  title: string;
  subtitle: string;
  narrator: string;
  seconds: number;
  category: CategoryId;
  isNew?: boolean;
};

export const CATEGORIES: Category[] = [
  { id: 'sleep', title: 'Sleep', colors: ['#3b4a7a', '#8a9bd1'], gains: ['Fall asleep faster', 'Quiet a busy mind at night', 'Wake up more rested'] },
  { id: 'focus', title: 'Focus', colors: ['#00a63e', '#9be7b4'], gains: ['Sharper attention', 'Less mind-wandering', 'Easier deep work'] },
  { id: 'anxiety', title: 'Anxiety', colors: ['#2f7d6d', '#a7dccf'], gains: ['A calmer body', 'Space from anxious thoughts', 'Steadier breathing'] },
  { id: 'breathe', title: 'Breathe', colors: ['#0284c7', '#9bd9f5'], gains: ['A slower heart rate', 'Calm in a few minutes', 'A skill to use anywhere'] },
  { id: 'body', title: 'Body scan', colors: ['#6b5b95', '#c9bde8'], gains: ['Release held tension', 'Notice your body again', 'Better sleep after'] },
  { id: 'morning', title: 'Morning', colors: ['#c2410c', '#fcd2a8'], gains: ['Start the day with intent', 'More energy, less rush', 'A steady mood all day'] },
];

export const SESSIONS: Session[] = [
  { id: '1', title: 'Deep rest', subtitle: 'Let your mind settle into stillness', narrator: 'Sara Lin', seconds: 600, category: 'sleep' },
  { id: '2', title: 'Clear mind', subtitle: 'Find your centre and sharpen your attention', narrator: 'David Park', seconds: 300, category: 'focus' },
  { id: '3', title: 'Morning light', subtitle: 'Start the day calm and clear', narrator: 'Sara Lin', seconds: 480, category: 'morning', isNew: true },
  { id: '4', title: 'Let go', subtitle: 'Loosen the grip of anxious thoughts', narrator: 'Emma Walsh', seconds: 720, category: 'anxiety' },
  { id: '5', title: 'Ocean breath', subtitle: 'Slow, steady breathing like waves', narrator: 'David Park', seconds: 300, category: 'breathe', isNew: true },
  { id: '6', title: 'Body unwind', subtitle: 'Scan and soften, head to toe', narrator: 'Emma Walsh', seconds: 900, category: 'body' },
  { id: '7', title: 'Quiet forest', subtitle: 'A slow walk among the trees, in your mind', narrator: 'Sara Lin', seconds: 600, category: 'anxiety' },
  { id: '8', title: 'Five minutes', subtitle: 'A quick reset, anytime, anywhere', narrator: 'David Park', seconds: 300, category: 'focus', isNew: true },
  { id: '9', title: 'Star sleep', subtitle: 'Drift off under a sky of stars', narrator: 'Emma Walsh', seconds: 1200, category: 'sleep' },
  { id: '10', title: 'Ground and root', subtitle: 'Come back to the present moment', narrator: 'Sara Lin', seconds: 480, category: 'body' },
];

export const categoryOf = (s: Session) => CATEGORIES.find((c) => c.id === s.category)!;
export const sessionById = (id: string) => SESSIONS.find((s) => s.id === id);
export const minutesOf = (s: Session) => Math.round(s.seconds / 60);

export type Phase = { type: 'in' | 'hold' | 'out'; seconds: number };
export type BreathPattern = {
  id: string;
  title: string;
  description: string;
  rhythm: string;
  phases: Phase[];
  minutes: number;
};

export const BREATH_PATTERNS: BreathPattern[] = [
  { id: 'calm', title: 'Calm', description: 'Ease anxiety and settle the mind', rhythm: '4 · 6', phases: [{ type: 'in', seconds: 4 }, { type: 'out', seconds: 6 }], minutes: 3 },
  { id: 'box', title: 'Box breathing', description: 'Find focus and steady balance', rhythm: '4 · 4 · 4 · 4', phases: [{ type: 'in', seconds: 4 }, { type: 'hold', seconds: 4 }, { type: 'out', seconds: 4 }, { type: 'hold', seconds: 4 }], minutes: 4 },
  { id: '478', title: '4-7-8', description: 'Drift towards deep, restful sleep', rhythm: '4 · 7 · 8', phases: [{ type: 'in', seconds: 4 }, { type: 'hold', seconds: 7 }, { type: 'out', seconds: 8 }], minutes: 3 },
  { id: 'coherent', title: 'Coherent', description: 'Breath and heart in an even rhythm', rhythm: '5 · 5', phases: [{ type: 'in', seconds: 5 }, { type: 'out', seconds: 5 }], minutes: 5 },
];

export const PHASE_LABEL: Record<Phase['type'], string> = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out' };

export const FAQ = [
  ['How long should I meditate?', 'Five minutes a day is a good start. Set your daily goal in Profile and build from there.'],
  ['When is the best time?', 'Whenever you can do it most days. Mornings set the tone; the Sleep sessions are made for bedtime.'],
  ['What counts towards my streak?', 'Any finished session or breathing exercise on a day keeps your streak going.'],
  ['My mind keeps wandering. Am I doing it wrong?', 'No. Noticing that you wandered and coming back is the practice itself.'],
  ['Can I use it without headphones?', 'Yes, though headphones help you hear the guidance clearly.'],
] as const;

export const LANGUAGES = [
  ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'],
  ['it', 'Italiano'], ['pt', 'Português'], ['ja', '日本語'],
] as const;
