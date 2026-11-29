import { DISHES, RESTAURANTS } from '@/lib/eats/sample';
import type { BasketLine, CuisineId, Dish, OrderStatus, Restaurant, Speed, Voucher } from '@/lib/eats/types';

// Pure functions: prices, the basket, search and the order's progress.
// No storage, no React. The tests import these directly.

// ── Money ─────────────────────────────────────────────────────
/** 1250 → "£12.50". 0 → "Free" when asked. */
export function money(p: number, opts: { free?: boolean } = {}) {
  if (opts.free && p === 0) return 'Free';
  return `${p < 0 ? '−' : ''}£${(Math.abs(p) / 100).toFixed(2)}`;
}

export const SERVICE_FEE = 99;
export const PRIORITY_FEE = 199;
export const TIPS = [0, 100, 200, 300] as const;

// ── Basket lines ──────────────────────────────────────────────
const dishById = (id: string) => DISHES.find((d) => d.id === id);

/** One of the dish, with its size and extras. */
export function unitPrice(dish: Dish, sizeId: string | undefined, extraIds: string[]) {
  const size = dish.sizes?.find((s) => s.id === sizeId)?.price ?? 0;
  const extras = (dish.extras ?? []).filter((e) => extraIds.includes(e.id)).reduce((s, e) => s + e.price, 0);
  return dish.price + size + extras;
}

export function linePrice(line: BasketLine) {
  const dish = dishById(line.dishId);
  return dish ? unitPrice(dish, line.sizeId, line.extraIds) * line.qty : 0;
}

/** "Large · Burrata · Chilli oil": what she picked, for the basket and receipts. */
export function lineDetail(line: BasketLine) {
  const dish = dishById(line.dishId);
  if (!dish) return '';
  const size = dish.sizes && line.sizeId && line.sizeId !== dish.sizes[0]!.id ? dish.sizes.find((s) => s.id === line.sizeId)?.label : undefined;
  const extras = (dish.extras ?? []).filter((e) => line.extraIds.includes(e.id)).map((e) => e.label);
  return [size, ...extras, line.note ? `“${line.note}”` : undefined].filter(Boolean).join(' · ');
}

/** The same dish picked the same way goes on one line. */
export const lineKey = (dishId: string, sizeId: string | undefined, extraIds: string[], note = '') => [dishId, sizeId ?? '', [...extraIds].sort().join('+'), note.trim()].join('|');

/** Adds to the basket, joining a line that's already there. */
export function addLine(lines: BasketLine[], add: Omit<BasketLine, 'key'>): BasketLine[] {
  const key = lineKey(add.dishId, add.sizeId, add.extraIds, add.note);
  const there = lines.find((l) => l.key === key);
  if (there) return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + add.qty) } : l));
  return [...lines, { ...add, key }];
}

/** Changes a line's count; at zero it goes. */
export const setQty = (lines: BasketLine[], key: string, qty: number) =>
  qty <= 0 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l));

export const itemCount = (lines: BasketLine[]) => lines.reduce((s, l) => s + l.qty, 0);
export const subtotal = (lines: BasketLine[]) => lines.reduce((s, l) => s + linePrice(l), 0);

// ── Vouchers and the bill ─────────────────────────────────────
export function voucherProblem(v: Voucher, food: number) {
  return food < v.minSpend ? `Spend ${money(v.minSpend - food)} more to use this` : null;
}

export function quote(o: { lines: BasketLine[]; restaurant: Restaurant; speed: Speed; tip: number; voucher?: Voucher | null }) {
  const food = subtotal(o.lines);
  const delivery = o.restaurant.fee;
  const priority = o.speed === 'priority' ? PRIORITY_FEE : 0;
  const v = o.voucher && !voucherProblem(o.voucher, food) ? o.voucher : null;
  let discount = 0;
  if (v?.off) discount = Math.min(v.off, food);
  if (v?.percent) discount = Math.round((food * v.percent) / 100);
  if (v?.freeDelivery) discount = delivery;
  const total = food + delivery + SERVICE_FEE + priority + o.tip - discount;
  return { food, delivery, service: SERVICE_FEE, priority, tip: o.tip, discount, total };
}

// ── Restaurants ───────────────────────────────────────────────
export const etaText = (r: Restaurant, speed: Speed = 'standard') => {
  const less = speed === 'priority' ? 5 : 0;
  return `${r.eta[0] - less}–${r.eta[1] - less} min`;
};

/** "20–30 min · £1.99 delivery" or "… · Free delivery". */
export const deliveryLine = (r: Restaurant) => `${etaText(r)} · ${r.fee ? `${money(r.fee)} delivery` : 'Free delivery'}`;

/**
 * Restaurants for a search: by name, tags or any dish on the menu, and the
 * cuisine if one is picked. Best rated first.
 */
export function search(query: string, cuisine: CuisineId | 'all' = 'all') {
  const q = query.trim().toLowerCase();
  return RESTAURANTS.filter((r) => cuisine === 'all' || r.cuisine === cuisine)
    .filter((r) => {
      if (!q) return true;
      if (r.name.toLowerCase().includes(q) || r.tags.toLowerCase().includes(q)) return true;
      return DISHES.some((d) => d.restaurantId === r.id && (d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)));
    })
    .sort((a, b) => b.rating - a.rating);
}

/** Dishes matching a search, for "Dishes" under the restaurants. */
export function searchDishes(query: string) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return DISHES.filter((d) => d.name.toLowerCase().includes(q)).slice(0, 6);
}

// ── An order's progress ───────────────────────────────────────
// The sample runs fast so you can watch it: the whole thing takes 90 seconds.
// A real app gets the status from the restaurant and the rider.
export const STEPS: { status: OrderStatus; label: string; detail: string }[] = [
  { status: 'placed', label: 'Order placed', detail: 'The restaurant has your order' },
  { status: 'preparing', label: 'Being made', detail: 'Your food is being cooked' },
  { status: 'on-the-way', label: 'On the way', detail: 'Your rider is heading to you' },
  { status: 'delivered', label: 'Delivered', detail: 'Enjoy your food' },
];
const AT = { preparing: 10, onTheWay: 30, delivered: 90 }; // seconds after placing

export function progressAt(placedAt: string, now: number) {
  const s = (now - new Date(placedAt).getTime()) / 1000;
  const status: OrderStatus = s >= AT.delivered ? 'delivered' : s >= AT.onTheWay ? 'on-the-way' : s >= AT.preparing ? 'preparing' : 'placed';
  /** How far along the road the rider is, 0 to 1. */
  const ride = Math.max(0, Math.min(1, (s - AT.onTheWay) / (AT.delivered - AT.onTheWay)));
  /** Minutes left, as she'd see it in a real order (the sample's seconds, scaled up). */
  const minutesLeft = Math.max(0, Math.ceil(((AT.delivered - s) / AT.delivered) * 30));
  return { status, step: STEPS.findIndex((x) => x.status === status), ride, minutesLeft };
}
