import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { addToLines, NO_FILTERS, setLineQty, totals } from '@/lib/shoes/logic';
import { ADDRESSES, CARDS, makeOrders } from '@/lib/shoes/sample';
import type { Address, BagLine, Filters, Order, Shipping, Size } from '@/lib/shoes/types';

// ============================================================
// Everything Grmlin Shoes keeps, on this phone.
// ============================================================
// UI only: no payments, no stock. "Place order" saves a sample order. For a
// real shop, swap these functions for calls to your own server and payment
// provider; keep the shapes in types.ts and the screens don't change.
// ============================================================

type State = {
  bag: BagLine[];
  wishlist: string[];
  filters: Filters;
  addresses: Address[];
  addressId: string;
  cardId: string;
  shipping: Shipping;
  orders: Order[];
  recent: string[];
};

const KEY = 'grmlin.shoes';
const fresh = (): State => ({
  bag: [{ key: 'court|8', productId: 'court', size: 8, qty: 1 }],
  wishlist: ['boot', 'chunky'],
  filters: NO_FILTERS,
  addresses: ADDRESSES,
  addressId: ADDRESSES[0]!.id,
  cardId: CARDS[0]!.id,
  shipping: 'standard',
  // The sample's totals come from the same sums as a real order.
  orders: makeOrders().map((o) => ({ ...o, total: totals(o.lines, o.shipping).total })),
  recent: ['boots', 'white'],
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

export async function loadShoes() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...fresh(), ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // Unreadable storage: start from the sample.
  }
}

export const useShoes = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => state
  );

// ── Bag and wishlist ──────────────────────────────────────────
export const addToBag = (productId: string, size: Size) => set((s) => ({ bag: addToLines(s.bag, productId, size) }));
export const changeQty = (key: string, qty: number) => set((s) => ({ bag: setLineQty(s.bag, key, qty) }));
export const clearBag = () => set({ bag: [] });

export const toggleWish = (id: string) => set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [id, ...s.wishlist] }));

// ── Shop and search ───────────────────────────────────────────
export const setFilters = (filters: Filters) => set({ filters });

export function rememberSearch(q: string) {
  const t = q.trim().toLowerCase();
  if (t.length < 2) return;
  set((s) => ({ recent: [t, ...s.recent.filter((x) => x !== t)].slice(0, 6) }));
}
export const clearRecent = () => set({ recent: [] });

// ── Checkout ──────────────────────────────────────────────────
export const setShipping = (shipping: Shipping) => set({ shipping });
export const setAddress = (addressId: string) => set({ addressId });
export const setCard = (cardId: string) => set({ cardId });

export function addAddress(a: Omit<Address, 'id'>) {
  const id = `a${Date.now().toString(36)}`;
  set((s) => ({ addresses: [...s.addresses, { ...a, id }], addressId: id }));
}

/** The bag becomes an order (sample: no payment is taken). */
export function placeOrder() {
  const s = state;
  if (!s.bag.length) return null;
  const order: Order = {
    id: `o${Date.now().toString(36)}`,
    number: `GS-${10500 + s.orders.length}`,
    lines: s.bag,
    total: totals(s.bag, s.shipping).total,
    shipping: s.shipping,
    placedAt: new Date().toISOString(),
    addressId: s.addressId,
    cardId: s.cardId,
  };
  set({ orders: [order, ...s.orders], bag: [] });
  return order.id;
}

export const resetShoes = () => set(fresh());
