import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { addLine, quote, setQty } from '@/lib/eats/logic';
import { ADDRESSES, makeOrders, PAYMENTS, restaurant, VOUCHERS } from '@/lib/eats/sample';
import type { Address, BasketLine, Order, Speed } from '@/lib/eats/types';

// ============================================================
// Everything Grmlin Eats keeps, on this phone.
// ============================================================
// UI only: no payments, no real restaurants. "Place order" saves a sample
// order and the tracking plays out by itself. For a real app, swap these
// functions for calls to your own server and a payment provider; keep the
// shapes in types.ts and the screens don't change.
// ============================================================

type State = {
  /** One restaurant per basket, as in every delivery app. */
  basket: { restaurantId: string | null; lines: BasketLine[] };
  speed: Speed;
  tip: number;
  voucher: string | null;
  addressId: string;
  paymentId: string;
  addresses: Address[];
  orders: Order[];
  favourites: string[];
  recent: string[];
};

const KEY = 'grmlin.eats';

const fresh = (): State => ({
  basket: { restaurantId: null, lines: [] },
  speed: 'standard',
  tip: 100,
  voucher: null,
  addressId: ADDRESSES[0]!.id,
  paymentId: PAYMENTS[0]!.id,
  addresses: ADDRESSES,
  // The sample's totals come from the same sums as a real order.
  orders: makeOrders().map((o) => ({ ...o, total: quote({ lines: o.lines, restaurant: restaurant(o.restaurantId)!, speed: 'standard', tip: 0 }).total })),
  favourites: ['forno', 'green'],
  recent: ['ramen', 'pizza'],
});

let state: State = fresh();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof change === 'function' ? change(state) : change) };
  listeners.forEach((l) => l());
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 300);
}

export async function loadEats() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...fresh(), ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // Unreadable storage: start from the sample.
  }
}

export const useEats = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => state
  );

export const voucherOf = (s: State = state) => VOUCHERS.find((v) => v.code === s.voucher) ?? null;

// ── Basket ────────────────────────────────────────────────────
/**
 * Adds a dish. If the basket holds another restaurant's food, nothing is
 * added and it says so: the screen asks before starting a new basket.
 */
export function addToBasket(restaurantId: string, line: Omit<BasketLine, 'key'>): 'added' | 'other-restaurant' {
  const b = state.basket;
  if (b.restaurantId && b.restaurantId !== restaurantId && b.lines.length) return 'other-restaurant';
  set({ basket: { restaurantId, lines: addLine(b.restaurantId === restaurantId ? b.lines : [], line) } });
  return 'added';
}

/** Empties the basket and starts it with this restaurant's dish. */
export function startNewBasket(restaurantId: string, line: Omit<BasketLine, 'key'>) {
  set({ basket: { restaurantId, lines: addLine([], line) }, voucher: null });
}

export const setLineQty = (key: string, qty: number) =>
  set((s) => {
    const lines = setQty(s.basket.lines, key, qty);
    return { basket: { restaurantId: lines.length ? s.basket.restaurantId : null, lines } };
  });

export const clearBasket = () => set({ basket: { restaurantId: null, lines: [] }, voucher: null });

// ── Checkout choices ──────────────────────────────────────────
export const setSpeed = (speed: Speed) => set({ speed });
export const setTip = (tip: number) => set({ tip });
export const setVoucher = (voucher: string | null) => set({ voucher });
export const setAddress = (addressId: string) => set({ addressId });
export const setPayment = (paymentId: string) => set({ paymentId });

export function addAddress(a: Omit<Address, 'id'>) {
  const id = `a${Date.now().toString(36)}`;
  set((s) => ({ addresses: [...s.addresses, { ...a, id }], addressId: id }));
}

/** Turns the basket into an order (sample: no payment is taken). */
export function placeOrder() {
  const s = state;
  const r = s.basket.restaurantId ? restaurant(s.basket.restaurantId) : undefined;
  if (!r || !s.basket.lines.length) return null;
  const q = quote({ lines: s.basket.lines, restaurant: r, speed: s.speed, tip: s.tip, voucher: voucherOf(s) });
  const order: Order = {
    id: `o${Date.now().toString(36)}`,
    restaurantId: r.id,
    lines: s.basket.lines,
    total: q.total,
    placedAt: new Date().toISOString(),
    status: 'placed',
    addressId: s.addressId,
  };
  set({ orders: [order, ...s.orders], basket: { restaurantId: null, lines: [] }, voucher: null });
  return order.id;
}

/** Puts a past order's food back in the basket. */
export const reorder = (o: Order) => set({ basket: { restaurantId: o.restaurantId, lines: o.lines }, voucher: null });

export const rateOrder = (id: string, rating: number) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, rating } : o)) }));

// ── Favourites and search ─────────────────────────────────────
export const toggleFavourite = (id: string) =>
  set((s) => ({ favourites: s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [id, ...s.favourites] }));

export function rememberSearch(q: string) {
  const t = q.trim().toLowerCase();
  if (t.length < 2) return;
  set((s) => ({ recent: [t, ...s.recent.filter((x) => x !== t)].slice(0, 6) }));
}

export const clearRecent = () => set({ recent: [] });
export const resetEats = () => set(fresh());
