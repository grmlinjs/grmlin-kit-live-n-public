import { PRODUCTS } from '@/lib/shoes/sample';
import type { BagLine, Filters, OrderStatus, Product, Shipping, Size } from '@/lib/shoes/types';

// Pure functions: prices, the bag, filters and an order's progress. No
// storage, no React. The tests import these directly.

/** 9500 → "£95"; 9550 → "£95.50". Whole pounds drop the pence, as shops do. */
export function money(p: number) {
  const pounds = Math.abs(p) / 100;
  return `${p < 0 ? '−' : ''}£${Number.isInteger(pounds) ? pounds : pounds.toFixed(2)}`;
}

/** 7.5 → "UK 7.5" */
export const sizeLabel = (s: Size) => `UK ${s}`;

export const percentOff = (p: Product) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);

export const reviewAverage = (p: Product) => (p.reviews.length ? Math.round((p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length) * 10) / 10 : p.rating);

// ── The bag ───────────────────────────────────────────────────
const byId = (id: string) => PRODUCTS.find((p) => p.id === id);

/** The same shoe in the same size is one line. */
export function addToLines(lines: BagLine[], productId: string, size: Size, qty = 1): BagLine[] {
  const key = `${productId}|${size}`;
  if (lines.some((l) => l.key === key)) return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(5, l.qty + qty) } : l));
  return [...lines, { key, productId, size, qty: Math.min(5, qty) }];
}

export const setLineQty = (lines: BagLine[], key: string, qty: number) =>
  qty <= 0 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, qty: Math.min(5, qty) } : l));

export const bagCount = (lines: BagLine[]) => lines.reduce((s, l) => s + l.qty, 0);
export const bagSubtotal = (lines: BagLine[]) => lines.reduce((s, l) => s + (byId(l.productId)?.price ?? 0) * l.qty, 0);
/** What she saves against the old prices. */
export const bagSavings = (lines: BagLine[]) => lines.reduce((s, l) => { const p = byId(l.productId); return s + (p?.was ? (p.was - p.price) * l.qty : 0); }, 0);

export const FREE_DELIVERY_FROM = 10000;
export const SHIPPING = {
  standard: { label: 'Standard', detail: '3 to 5 working days', price: 495 },
  express: { label: 'Express', detail: 'Next working day', price: 995 },
} as const;

/** Standard is free over £100; express always costs. */
export function shippingCost(subtotal: number, s: Shipping) {
  if (s === 'standard' && subtotal >= FREE_DELIVERY_FROM) return 0;
  return SHIPPING[s].price;
}

export function totals(lines: BagLine[], s: Shipping = 'standard') {
  const subtotal = bagSubtotal(lines);
  const shipping = lines.length ? shippingCost(subtotal, s) : 0;
  return { subtotal, shipping, total: subtotal + shipping, savings: bagSavings(lines), toFree: Math.max(0, FREE_DELIVERY_FROM - subtotal) };
}

// ── Shop filters ──────────────────────────────────────────────
export const NO_FILTERS: Filters = { sort: 'featured', sizes: [], maxPrice: null };

export function filterProducts(list: Product[], category: string, f: Filters) {
  const out = list.filter(
    (p) => (category === 'All' || p.category === category) && (!f.sizes.length || f.sizes.some((s) => p.sizes.includes(s))) && (f.maxPrice === null || p.price <= f.maxPrice)
  );
  if (f.sort === 'price-low') return [...out].sort((a, b) => a.price - b.price);
  if (f.sort === 'price-high') return [...out].sort((a, b) => b.price - a.price);
  if (f.sort === 'rating') return [...out].sort((a, b) => b.rating - a.rating);
  return out;
}

/** How many filters are on, for the badge on the button. */
export const filterCount = (f: Filters) => f.sizes.length + (f.maxPrice !== null ? 1 : 0) + (f.sort !== 'featured' ? 1 : 0);

export function searchProducts(q: string) {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  return PRODUCTS.filter((p) => [p.name, p.category, p.colour, p.description].some((x) => x.toLowerCase().includes(t)));
}

// ── An order's progress ───────────────────────────────────────
// Days after ordering. A real shop gets these from its warehouse and courier.
export const ORDER_STEPS: { status: OrderStatus; label: string; day: (s: Shipping) => number }[] = [
  { status: 'ordered', label: 'Ordered', day: () => 0 },
  { status: 'packed', label: 'Packed', day: () => 0.25 },
  { status: 'shipped', label: 'On its way', day: (s) => (s === 'express' ? 0.5 : 1) },
  { status: 'delivered', label: 'Delivered', day: (s) => (s === 'express' ? 1 : 4) },
];

export function orderStatus(placedAt: string, s: Shipping, now: number) {
  const days = (now - new Date(placedAt).getTime()) / 86_400_000;
  let step = 0;
  ORDER_STEPS.forEach((x, i) => {
    if (days >= x.day(s)) step = i;
  });
  const due = new Date(new Date(placedAt).getTime() + ORDER_STEPS[3]!.day(s) * 86_400_000);
  return { step, status: ORDER_STEPS[step]!.status, due };
}

export const shortDate = (d: Date | string) => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
