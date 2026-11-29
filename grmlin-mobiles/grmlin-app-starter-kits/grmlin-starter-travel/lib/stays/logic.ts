import { STAYS } from '@/lib/stays/sample';
import type { Booking, Day, Guests, Kind, Stay } from '@/lib/stays/types';

// Pure functions: dates, prices, availability, search. No storage, no React.
// The tests import these directly.

// ── Money ─────────────────────────────────────────────────────
/** 14500 → "£145"; 14550 → "£145.50". */
export function money(p: number) {
  const pounds = p / 100;
  return `£${pounds.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(pounds) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

// ── Days ──────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date = new Date()): Day => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Noon on that day, so adding days never trips over a clock change. */
export const dayDate = (day: Day) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y!, m! - 1, d!, 12);
};
export const addDays = (day: Day, n: number) => {
  const d = dayDate(day);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
export const nightsBetween = (a: Day, b: Day) => Math.round((dayDate(b).getTime() - dayDate(a).getTime()) / 86_400_000);

/** "12–15 Jun", "30 Jun – 2 Jul", "28 Dec 2026 – 2 Jan 2027". */
export function rangeLabel(a: Day, b: Day) {
  const x = dayDate(a);
  const y = dayDate(b);
  const month = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short' });
  if (x.getFullYear() !== y.getFullYear()) return `${x.getDate()} ${month(x)} ${x.getFullYear()} – ${y.getDate()} ${month(y)} ${y.getFullYear()}`;
  if (x.getMonth() !== y.getMonth()) return `${x.getDate()} ${month(x)} – ${y.getDate()} ${month(y)}`;
  return `${x.getDate()}–${y.getDate()} ${month(y)}`;
}

export const longDate = (day: Day) => dayDate(day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** A month as weeks of days, Monday first; null pads the edges. */
export function monthGrid(year: number, month: number): (Day | null)[][] {
  const first = new Date(year, month, 1, 12);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (Day | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => dayKey(new Date(year, month, i + 1, 12)))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

// ── Availability ──────────────────────────────────────────────
/**
 * Nights already booked by other guests. Sample: a steady pattern made from
 * the stay and the date, so it's the same every time. A real app asks the
 * server for the stay's calendar.
 */
export function isBooked(stay: Stay, day: Day) {
  const n = Number(stay.id.slice(1)) * 7 + Math.floor(dayDate(day).getTime() / 86_400_000);
  return n % 11 === 0 || n % 11 === 1 || n % 17 === 3;
}

/** Can she stay every night from check-in to the night before check-out? */
export function rangeFree(stay: Stay, checkIn: Day, checkOut: Day, booked: (s: Stay, d: Day) => boolean = isBooked) {
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) if (booked(stay, d)) return false;
  return true;
}

// ── Guests and price ──────────────────────────────────────────
export const guestCount = (g: Guests) => g.adults + g.children;

/** "2 guests, 1 pet" */
export function guestLabel(g: Guests) {
  const n = guestCount(g);
  const parts = [`${n} ${n === 1 ? 'guest' : 'guests'}`];
  if (g.pets) parts.push(`${g.pets} ${g.pets === 1 ? 'pet' : 'pets'}`);
  return parts.join(', ');
}

export const SERVICE_RATE = 0.1;
/** A week or more takes 10% off the nights. */
export const WEEK_DISCOUNT = 0.1;

export function quote(stay: Stay, nights: number) {
  const stayCost = stay.price * nights;
  const discount = nights >= 7 ? Math.round(stayCost * WEEK_DISCOUNT) : 0;
  const service = Math.round((stayCost - discount + stay.cleaning) * SERVICE_RATE);
  return { nights, stayCost, discount, cleaning: stay.cleaning, service, total: stayCost - discount + stay.cleaning + service };
}

// ── Search ────────────────────────────────────────────────────
export function searchStays(o: { where?: string; kind?: Kind | 'all'; guests?: number }) {
  const q = (o.where ?? '').trim().toLowerCase();
  return STAYS.filter((s) => (!o.kind || o.kind === 'all' || s.kind === o.kind) && (!q || s.place.toLowerCase().includes(q) || s.title.toLowerCase().includes(q)) && (!o.guests || s.guests >= o.guests));
}

// ── Trips ─────────────────────────────────────────────────────
export function tripWhen(b: Booking, today: Day) {
  if (today < b.checkIn) return { state: 'upcoming' as const, days: nightsBetween(today, b.checkIn) };
  if (today < b.checkOut) return { state: 'now' as const, days: nightsBetween(today, b.checkOut) };
  return { state: 'past' as const, days: nightsBetween(b.checkOut, today) };
}

/** "GS7K2Q": a short code to show the host. */
export function bookingCode(rand: () => number = Math.random) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'GS' + Array.from({ length: 4 }, () => chars[Math.floor(rand() * chars.length)]).join('');
}

/** A sample host's reply, so the chat answers back. */
export function hostReply(text: string, host: string) {
  const t = text.toLowerCase();
  if (/park/.test(t)) return 'There’s free parking right outside. See you soon!';
  if (/check.?in|arriv|key|code/.test(t)) return 'Check-in is from 3pm. I’ll send the door code the day before you arrive.';
  if (/pet|dog/.test(t)) return 'Well-behaved pets are welcome. There’s a bowl in the kitchen.';
  if (/thank/.test(t)) return 'You’re welcome! Have a lovely trip.';
  return `Thanks for your message! ${host} here. I’ll get back to you properly soon.`;
}
