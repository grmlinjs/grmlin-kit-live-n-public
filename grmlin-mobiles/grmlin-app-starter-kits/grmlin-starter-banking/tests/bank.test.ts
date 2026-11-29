/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { expiryValid, formatCardNumber, formatExpiry, luhnValid } from '../lib/bank/card-number';
import { dayLabel, groupByDay } from '../lib/bank/dates';
import { amountToCents, displayAmount, pressKey } from '../lib/bank/keypad';
import { passwordStrength } from '../lib/bank/password';
import { formatCents, parseCents } from '../lib/money';

const type = (keys: string) => [...keys].reduce((a, k) => pressKey(a, k === '<' ? 'back' : k), '');

describe('money (integer cents)', () => {
  it('formats cents, with a sign for money in', () => {
    expect(formatCents(123456)).toBe('$1,234.56');
    expect(formatCents(-850)).toBe('-$8.50');
    expect(formatCents(25000, { sign: true })).toBe('+$250.00');
    expect(formatCents(570000, { whole: true })).toBe('$5,700');
  });
  it('reads typed amounts as cents, never floats', () => {
    expect(parseCents('12.5')).toBe(1250);
    expect(parseCents('0.07')).toBe(7);
    expect(parseCents('1,000')).toBe(100000);
    expect(parseCents('12.345')).toBeNull();
    expect(parseCents('abc')).toBeNull();
  });
});

describe('amount keypad', () => {
  it('builds an amount and reads it as cents', () => {
    expect(type('125.5')).toBe('125.5');
    expect(amountToCents(type('125.5'))).toBe(12550);
    expect(amountToCents(type('0.07'))).toBe(7);
  });
  it('allows two decimals and one point, and no leading zeros', () => {
    expect(type('1.239')).toBe('1.23');
    expect(type('1..5')).toBe('1.5');
    expect(type('007')).toBe('7');
    expect(type('.5')).toBe('0.5');
  });
  it('deletes, and stops at 7 whole digits', () => {
    expect(type('12<')).toBe('1');
    expect(type('123456789')).toBe('1234567');
  });
  it('shows thousands separators while typing', () => {
    expect(displayAmount('1234.5')).toBe('1,234.5');
    expect(displayAmount('')).toBe('0');
  });
});

describe('card numbers', () => {
  it('passes real test numbers and fails a wrong digit (Luhn)', () => {
    expect(luhnValid('4242424242424242')).toBe(true);
    expect(luhnValid('5425233430109903')).toBe(true);
    expect(luhnValid('4242424242424241')).toBe(false);
    expect(luhnValid('1234')).toBe(false);
  });
  it('spaces numbers like the card (Amex 4-6-5)', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
  });
  it('expiry: MM/YY, a real month, not in the past', () => {
    const now = new Date(2026, 10, 28);
    expect(formatExpiry('0129')).toBe('01/29');
    expect(expiryValid('11/26', now)).toBe(true);
    expect(expiryValid('10/26', now)).toBe(false);
    expect(expiryValid('13/29', now)).toBe(false);
  });
});

describe('password strength', () => {
  it('needs 12 characters and three of four checks', () => {
    expect(passwordStrength('short1!A').ok).toBe(false);
    expect(passwordStrength('alllowercaseletters').ok).toBe(false);
    expect(passwordStrength('Correct-horse-9').ok).toBe(true);
    expect(passwordStrength('').label).toBe('Weak');
  });
});

describe('dates', () => {
  const now = new Date(2026, 10, 28, 15, 0);
  it('names today and yesterday', () => {
    expect(dayLabel(new Date(2026, 10, 28, 0, 5).toISOString(), now)).toBe('Today');
    expect(dayLabel(new Date(2026, 10, 27, 23, 55).toISOString(), now)).toBe('Yesterday');
  });
  it('groups newest first', () => {
    const items = [
      { at: new Date(2026, 10, 27, 9).toISOString() },
      { at: new Date(2026, 10, 28, 9).toISOString() },
      { at: new Date(2026, 10, 28, 12).toISOString() },
    ];
    const g = groupByDay(items, (x) => x.at, now);
    expect(g.map((x) => [x.title, x.items.length])).toEqual([
      ['Today', 2],
      ['Yesterday', 1],
    ]);
  });
});
