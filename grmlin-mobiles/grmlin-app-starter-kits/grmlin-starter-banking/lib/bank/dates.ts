// Dates for people: "2 min ago", "Today", "Mon 14 Jul".

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today", "Yesterday", or "Mon 14 Jul" (adds the year when it isn't this year). */
export function dayLabel(iso: string, now = new Date()) {
  const d = new Date(iso);
  const diff = Math.round((startOfDay(now) - startOfDay(d)) / DAY);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff === -1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  });
}

/** "Just now", "12 min ago", "3 h ago", then "Yesterday 6:05 PM", then "14 Jul". */
export function timeLabel(iso: string, now = new Date()) {
  const d = new Date(iso);
  const mins = Math.round((now.getTime() - d.getTime()) / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 12 * 60 && startOfDay(d) === startOfDay(now)) return `${Math.round(mins / 60)} h ago`;
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const day = dayLabel(iso, now);
  return day === 'Today' || day === 'Yesterday' ? `${day} ${time}` : day;
}

/** "Next: 14 Jul", "In 3 days", "Tomorrow". */
export function dueLabel(iso: string, now = new Date()) {
  const diff = Math.round((startOfDay(new Date(iso)) - startOfDay(now)) / DAY);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 1 && diff < 7) return `In ${diff} days`;
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

/** Group items by day, newest first: [{ title: "Today", items }, …]. */
export function groupByDay<T>(items: T[], at: (t: T) => string, now = new Date()) {
  const groups: { title: string; items: T[] }[] = [];
  for (const item of [...items].sort((a, b) => at(b).localeCompare(at(a)))) {
    const title = dayLabel(at(item), now);
    const g = groups.find((x) => x.title === title);
    if (g) g.items.push(item);
    else groups.push({ title, items: [item] });
  }
  return groups;
}
