/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { phaseAt } from '../lib/zen/breath';
import { greeting, lastSevenDays, minutesToday, streak, totals } from '../lib/zen/stats';
import { clock } from '../lib/zen/time';

const now = new Date(2026, 10, 28, 15, 0);
const day = (d: number, h = 9, seconds = 600) => ({ at: new Date(2026, 10, d, h).toISOString(), seconds });

describe('streak', () => {
  it('counts days in a row, ending today', () => {
    expect(streak([day(28), day(27), day(26)], now)).toBe(3);
  });
  it("isn't broken until today is over (ends yesterday)", () => {
    expect(streak([day(27), day(26)], now)).toBe(2);
  });
  it('a missed day ends it', () => {
    expect(streak([day(28), day(26), day(25)], now)).toBe(1);
    expect(streak([day(25)], now)).toBe(0);
  });
  it('two sessions on one day count once', () => {
    expect(streak([day(28, 8), day(28, 20)], now)).toBe(1);
  });
});

describe('progress', () => {
  it("today's minutes add up only today", () => {
    expect(minutesToday([day(28, 8, 300), day(28, 10, 330), day(27)], now)).toBe(10);
  });
  it('totals', () => {
    expect(totals([day(28, 8, 300), day(27, 9, 600)])).toEqual({ sessions: 2, minutes: 15 });
  });
  it('the week dots run oldest to today', () => {
    const week = lastSevenDays([day(28), day(25)], now);
    expect(week.map((d) => d.done)).toEqual([false, false, false, true, false, false, true]);
    expect(week[6]!.today).toBe(true);
  });
  it('greets by time of day', () => {
    expect(greeting(new Date(2026, 0, 1, 8))).toBe('Good morning');
    expect(greeting(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 0, 1, 20))).toBe('Good evening');
  });
});

describe('breathing phases', () => {
  const box = [
    { type: 'in' as const, seconds: 4 },
    { type: 'hold' as const, seconds: 4 },
    { type: 'out' as const, seconds: 4 },
    { type: 'hold' as const, seconds: 4 },
  ];
  it('finds the phase and the seconds left in it', () => {
    expect(phaseAt(box, 0)).toMatchObject({ index: 0, left: 4 });
    expect(phaseAt(box, 5)).toMatchObject({ index: 1, left: 3 });
    expect(phaseAt(box, 11)).toMatchObject({ index: 2, left: 1 });
  });
  it('loops after a full cycle', () => {
    expect(phaseAt(box, 16)).toMatchObject({ index: 0, left: 4 });
    expect(phaseAt(box, 33)).toMatchObject({ index: 0, left: 3 });
  });
});

describe('clock', () => {
  it('shows minutes and seconds', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(125)).toBe('2:05');
    expect(clock(-3)).toBe('0:00');
  });
});
