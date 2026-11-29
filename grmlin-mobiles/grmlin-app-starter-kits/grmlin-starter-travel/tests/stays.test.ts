/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { addDays, guestLabel, hostReply, isBooked, monthGrid, money, nightsBetween, quote, rangeFree, rangeLabel, searchStays, tripWhen } from '../lib/stays/logic';
import { EXPERIENCES, makeBookings, STAYS, stay } from '../lib/stays/sample';
import type { Booking } from '../lib/stays/types';

const cabin = stay('s1')!; // £145 a night, £40 cleaning

describe('money and dates', () => {
  it('shows pounds', () => {
    expect(money(14500)).toBe('£145');
    expect(money(123450)).toBe('£1,234.50');
  });
  it('counts nights across months', () => {
    expect(nightsBetween('2026-01-30', '2026-02-02')).toBe(3);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('writes a range the short way', () => {
    expect(rangeLabel('2026-06-12', '2026-06-15')).toBe('12–15 Jun');
    expect(rangeLabel('2026-06-30', '2026-07-02')).toBe('30 Jun – 2 Jul');
    expect(rangeLabel('2026-12-30', '2027-01-02')).toBe('30 Dec 2026 – 2 Jan 2027');
  });
  it('a month grid starts on Monday', () => {
    const g = monthGrid(2026, 5); // June 2026 starts on a Monday
    expect(g[0]![0]).toBe('2026-06-01');
    expect(g.every((w) => w.length === 7)).toBe(true);
  });
});

describe('price', () => {
  it('nights, cleaning and a 10% service fee', () => {
    const q = quote(cabin, 3);
    expect(q.stayCost).toBe(43500);
    expect(q.service).toBe(Math.round((43500 + 4000) * 0.1));
    expect(q.total).toBe(43500 + 4000 + q.service);
  });
  it('a week or more is 10% off the nights', () => {
    const q = quote(cabin, 7);
    expect(q.discount).toBe(Math.round(145 * 7 * 100 * 0.1));
    expect(quote(cabin, 6).discount).toBe(0);
  });
});

describe('availability', () => {
  it('a range is free only if every night is', () => {
    const taken = (_s: unknown, d: string) => d === '2026-06-14';
    expect(rangeFree(cabin, '2026-06-12', '2026-06-14', taken)).toBe(true); // leaves the morning of the 14th
    expect(rangeFree(cabin, '2026-06-12', '2026-06-15', taken)).toBe(false);
  });
  it('the sample calendar has some taken nights, the same every time', () => {
    const days = Array.from({ length: 60 }, (_, i) => addDays('2026-06-01', i));
    const taken = days.filter((d) => isBooked(cabin, d));
    expect(taken.length).toBeGreaterThan(3);
    expect(taken.length).toBeLessThan(30);
    expect(days.filter((d) => isBooked(cabin, d))).toEqual(taken);
  });
});

describe('search', () => {
  it('by place, kind and guests', () => {
    expect(searchStays({ where: 'lisbon' }).map((s) => s.id)).toEqual(['s9']);
    expect(searchStays({ kind: 'cabin' }).every((s) => s.kind === 'cabin')).toBe(true);
    expect(searchStays({ guests: 9 }).map((s) => s.id)).toEqual(['s8']);
  });
  it('guest words', () => {
    expect(guestLabel({ adults: 2, children: 1, pets: 1 })).toBe('3 guests, 1 pet');
    expect(guestLabel({ adults: 1, children: 0, pets: 0 })).toBe('1 guest');
  });
});

describe('trips', () => {
  const b = { checkIn: '2026-06-12', checkOut: '2026-06-15' } as Booking;
  it('upcoming, now, past', () => {
    expect(tripWhen(b, '2026-06-10')).toEqual({ state: 'upcoming', days: 2 });
    expect(tripWhen(b, '2026-06-13').state).toBe('now');
    expect(tripWhen(b, '2026-06-15').state).toBe('past');
  });
  it('the sample has one coming trip and one past', () => {
    const today = new Date();
    const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const states = makeBookings(today).map((x) => tripWhen(x, key).state);
    expect(states).toEqual(['upcoming', 'past']);
  });
  it('the sample host answers the question asked', () => {
    expect(hostReply('Where can I park?', 'Rita')).toContain('parking');
    expect(hostReply('What time is check in?', 'Rita')).toContain('3pm');
  });
});

describe('sample', () => {
  it('ids are unique and every stay has photos and reviews', () => {
    expect(new Set([...STAYS, ...EXPERIENCES].map((x) => x.id)).size).toBe(STAYS.length + EXPERIENCES.length);
    for (const s of STAYS) {
      expect(s.images.length).toBeGreaterThan(1);
      expect(s.reviews.length).toBeGreaterThan(0);
    }
  });
});
