// Progress from your history (tests/zen.test.ts). Pure: no storage, no clock
// unless one is passed in.

export type Done = { at: string; seconds: number };

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/**
 * Days in a row with at least one session, ending today, or yesterday if
 * today has none yet (the streak isn't broken until today is over).
 */
export function streak(history: Done[], now = new Date()) {
  const days = new Set(history.map((h) => dayKey(new Date(h.at))));
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Whole minutes practised today. */
export function minutesToday(history: Done[], now = new Date()) {
  const today = dayKey(now);
  const secs = history.filter((h) => dayKey(new Date(h.at)) === today).reduce((a, h) => a + h.seconds, 0);
  return Math.floor(secs / 60);
}

export function totals(history: Done[]) {
  return {
    sessions: history.length,
    minutes: Math.floor(history.reduce((a, h) => a + h.seconds, 0) / 60),
  };
}

/** The last 7 days, oldest first: did you practise that day? For the week dots. */
export function lastSevenDays(history: Done[], now = new Date()) {
  const days = new Set(history.map((h) => dayKey(new Date(h.at))));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return { label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), done: days.has(dayKey(d)), today: i === 6 };
  });
}

/** "Good morning" before noon, "Good afternoon" before 5 pm, then "Good evening". */
export function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
