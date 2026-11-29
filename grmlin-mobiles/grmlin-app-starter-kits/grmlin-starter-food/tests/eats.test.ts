/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { addLine, itemCount, lineDetail, linePrice, money, progressAt, quote, search, searchDishes, setQty, SERVICE_FEE, subtotal, unitPrice, voucherProblem } from '../lib/eats/logic';
import { DISHES, menuOf, restaurant, RESTAURANTS, VOUCHERS } from '../lib/eats/sample';
import type { BasketLine } from '../lib/eats/types';

const margherita = DISHES.find((d) => d.name === 'Margherita')!; // £11, large +£3.50, burrata +£3.50
const fries = DISHES.find((d) => d.name === 'Fries')!;
const forno = restaurant('forno')!; // free delivery
const stack = restaurant('stack')!; // £1.99 delivery

describe('money', () => {
  it('shows pounds and pence', () => {
    expect(money(1250)).toBe('£12.50');
    expect(money(-500)).toBe('−£5.00');
    expect(money(0, { free: true })).toBe('Free');
  });
});

describe('prices', () => {
  it('adds the size and extras', () => {
    expect(unitPrice(margherita, 'reg', [])).toBe(1100);
    expect(unitPrice(margherita, 'large', ['burrata'])).toBe(1800);
  });
  it('a line is the unit price times how many', () => {
    expect(linePrice({ key: 'k', dishId: margherita.id, qty: 2, sizeId: 'large', extraIds: [] })).toBe(2900);
  });
  it('says what was picked, but not the default size', () => {
    expect(lineDetail({ key: 'k', dishId: margherita.id, qty: 1, sizeId: 'reg', extraIds: ['chilli'], note: 'well done' })).toBe('Chilli oil · “well done”');
    expect(lineDetail({ key: 'k', dishId: margherita.id, qty: 1, sizeId: 'large', extraIds: [] })).toBe('Large');
  });
});

describe('basket', () => {
  it('the same dish picked the same way joins one line', () => {
    let lines: BasketLine[] = [];
    lines = addLine(lines, { dishId: fries.id, qty: 1, sizeId: 'reg', extraIds: [] });
    lines = addLine(lines, { dishId: fries.id, qty: 2, sizeId: 'reg', extraIds: [] });
    lines = addLine(lines, { dishId: fries.id, qty: 1, sizeId: 'large', extraIds: [] });
    expect(lines.length).toBe(2);
    expect(itemCount(lines)).toBe(4);
    expect(subtotal(lines)).toBe(3 * 400 + 550);
  });
  it('extras in any order are the same line', () => {
    let lines = addLine([], { dishId: margherita.id, qty: 1, sizeId: 'reg', extraIds: ['olives', 'chilli'] });
    lines = addLine(lines, { dishId: margherita.id, qty: 1, sizeId: 'reg', extraIds: ['chilli', 'olives'] });
    expect(lines.length).toBe(1);
  });
  it('zero takes a line out', () => {
    const lines = addLine([], { dishId: fries.id, qty: 1, extraIds: [] });
    expect(setQty(lines, lines[0]!.key, 0)).toEqual([]);
    expect(setQty(lines, lines[0]!.key, 99)[0]!.qty).toBe(20);
  });
});

describe('the bill', () => {
  const lines = addLine([], { dishId: margherita.id, qty: 2, sizeId: 'reg', extraIds: [] }); // £22
  const v = (code: string) => VOUCHERS.find((x) => x.code === code)!;

  it('adds delivery, service, priority and tip', () => {
    const q = quote({ lines, restaurant: stack, speed: 'priority', tip: 100 });
    expect(q.total).toBe(2200 + 199 + SERVICE_FEE + 199 + 100);
  });
  it('vouchers: money off, percent off, free delivery', () => {
    expect(quote({ lines, restaurant: forno, speed: 'standard', tip: 0, voucher: v('GRMLIN5') }).discount).toBe(500);
    expect(quote({ lines, restaurant: forno, speed: 'standard', tip: 0, voucher: v('TREAT10') }).discount).toBe(220);
    expect(quote({ lines, restaurant: stack, speed: 'standard', tip: 0, voucher: v('FREEDEL') }).discount).toBe(199);
  });
  it('a voucher under its minimum does nothing, and says why', () => {
    const small = addLine([], { dishId: fries.id, qty: 1, extraIds: [] }); // £4
    expect(quote({ lines: small, restaurant: stack, speed: 'standard', tip: 0, voucher: v('GRMLIN5') }).discount).toBe(0);
    expect(voucherProblem(v('GRMLIN5'), 400)).toBe('Spend £16.00 more to use this');
  });
});

describe('search', () => {
  it('finds restaurants by a dish on the menu', () => {
    expect(search('ramen').map((r) => r.id)).toEqual(['koi']);
    expect(searchDishes('ramen')[0]!.name).toBe('Prawn Ramen');
  });
  it('filters by cuisine, best rated first', () => {
    expect(search('', 'pizza').map((r) => r.id)).toEqual(['forno']);
    const all = search('');
    expect(all.length).toBe(RESTAURANTS.length);
    expect(all[0]!.rating).toBeGreaterThanOrEqual(all.at(-1)!.rating);
  });
});

describe('an order on its way', () => {
  const placed = '2026-03-10T12:00:00.000Z';
  const at = (s: number) => new Date(placed).getTime() + s * 1000;
  it('goes placed, being made, on the way, delivered', () => {
    expect(progressAt(placed, at(2)).status).toBe('placed');
    expect(progressAt(placed, at(15)).status).toBe('preparing');
    expect(progressAt(placed, at(60)).status).toBe('on-the-way');
    expect(progressAt(placed, at(60)).ride).toBeCloseTo(0.5);
    expect(progressAt(placed, at(120))).toMatchObject({ status: 'delivered', ride: 1, minutesLeft: 0 });
  });
});

describe('sample', () => {
  it('every dish belongs to a restaurant, and every restaurant has a menu', () => {
    for (const d of DISHES) expect(restaurant(d.restaurantId)).toBeDefined();
    for (const r of RESTAURANTS) expect(menuOf(r.id).length).toBeGreaterThan(0);
  });
  it('dish ids are unique', () => {
    expect(new Set(DISHES.map((d) => d.id)).size).toBe(DISHES.length);
  });
});
