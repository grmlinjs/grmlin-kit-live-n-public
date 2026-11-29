/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { addToLines, bagCount, filterCount, filterProducts, money, NO_FILTERS, orderStatus, percentOff, searchProducts, setLineQty, shippingCost, totals } from '../lib/shoes/logic';
import { PRODUCTS, product, SLIDES } from '../lib/shoes/sample';

const knit = product('knit')!; // £110, was £140

describe('money', () => {
  it('drops the pence on whole pounds', () => {
    expect(money(9500)).toBe('£95');
    expect(money(9550)).toBe('£95.50');
    expect(money(495)).toBe('£4.95');
  });
  it('sale percent', () => {
    expect(percentOff(knit)).toBe(21);
    expect(percentOff(product('court')!)).toBe(0);
  });
});

describe('bag', () => {
  it('same shoe, same size: one line, up to five', () => {
    let b = addToLines([], 'court', 8);
    b = addToLines(b, 'court', 8);
    b = addToLines(b, 'court', 9);
    expect(b.length).toBe(2);
    expect(bagCount(b)).toBe(3);
    expect(addToLines(b, 'court', 8, 10)[0]!.qty).toBe(5);
    expect(setLineQty(b, 'court|9', 0).length).toBe(1);
  });
  it('free standard delivery from £100, express always costs', () => {
    expect(shippingCost(9500, 'standard')).toBe(495);
    expect(shippingCost(10000, 'standard')).toBe(0);
    expect(shippingCost(20000, 'express')).toBe(995);
  });
  it('totals, with savings and how far to free delivery', () => {
    const t = totals(addToLines([], 'knit', 9, 1));
    expect(t).toMatchObject({ subtotal: 11000, shipping: 0, total: 11000, savings: 3000, toFree: 0 });
    expect(totals(addToLines([], 'heel', 5)).toFree).toBe(1100);
    expect(totals([]).shipping).toBe(0);
  });
});

describe('shop', () => {
  it('filters by category, size and price', () => {
    expect(filterProducts(PRODUCTS, 'Boots', NO_FILTERS).map((p) => p.id)).toEqual(['boot']);
    const small = filterProducts(PRODUCTS, 'All', { ...NO_FILTERS, sizes: [3] });
    expect(small.every((p) => p.sizes.includes(3))).toBe(true);
    expect(filterProducts(PRODUCTS, 'All', { ...NO_FILTERS, maxPrice: 10000 }).every((p) => p.price <= 10000)).toBe(true);
  });
  it('sorts', () => {
    const low = filterProducts(PRODUCTS, 'All', { ...NO_FILTERS, sort: 'price-low' });
    expect(low[0]!.price).toBeLessThanOrEqual(low.at(-1)!.price);
  });
  it('counts what is on', () => {
    expect(filterCount(NO_FILTERS)).toBe(0);
    expect(filterCount({ sort: 'rating', sizes: [7, 8], maxPrice: 13000 })).toBe(4);
  });
  it('searches name, style and colour', () => {
    expect(searchProducts('boot').map((p) => p.id)).toEqual(['boot']);
    expect(searchProducts('nude').map((p) => p.id)).toEqual(['heel']);
    expect(searchProducts('  ')).toEqual([]);
  });
});

describe('orders', () => {
  const placed = '2026-03-10T09:00:00.000Z';
  const day = (d: number) => new Date(placed).getTime() + d * 86_400_000;
  it('standard: ordered, packed, on its way, delivered on day 4', () => {
    expect(orderStatus(placed, 'standard', day(0.1)).status).toBe('ordered');
    expect(orderStatus(placed, 'standard', day(0.5)).status).toBe('packed');
    expect(orderStatus(placed, 'standard', day(2)).status).toBe('shipped');
    expect(orderStatus(placed, 'standard', day(5)).status).toBe('delivered');
  });
  it('express is there the next day', () => {
    expect(orderStatus(placed, 'express', day(1)).status).toBe('delivered');
  });
});

describe('sample', () => {
  it('every shoe has photos, sizes and a slide points at a real shoe', () => {
    for (const p of PRODUCTS) {
      expect(p.images.length).toBeGreaterThan(0);
      expect(p.sizes.length).toBeGreaterThan(0);
    }
    for (const s of SLIDES) expect(product(s.productId)).toBeDefined();
  });
});
