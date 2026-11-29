import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { addDays, bookingCode, dayKey, hostReply, nightsBetween, quote } from '@/lib/stays/logic';
import { makeBookings, makeThreads, stay } from '@/lib/stays/sample';
import type { Booking, Day, Guests, Thread } from '@/lib/stays/types';

// ============================================================
// Everything Grmlin Stays keeps, on this phone.
// ============================================================
// UI only: no payments, no real hosts. "Confirm and pay" saves a sample
// booking; the host's replies are made up. For a real app, swap these
// functions for calls to your own server; keep the shapes in types.ts and
// the screens don't change.
// ============================================================

type State = {
  /** The dates and guests she's searching with, used on every listing. */
  checkIn: Day | null;
  checkOut: Day | null;
  guests: Guests;
  saved: string[];
  bookings: Booking[];
  threads: Thread[];
  recent: string[];
};

const KEY = 'grmlin.stays';
const fresh = (): State => {
  const today = dayKey();
  return {
    checkIn: addDays(today, 30),
    checkOut: addDays(today, 33),
    guests: { adults: 2, children: 0, pets: 0 },
    saved: ['s1', 's4', 'x1'],
    // The sample's totals come from the same sums as a real booking.
    bookings: makeBookings().map((b) => ({ ...b, total: quote(stay(b.stayId)!, nightsBetween(b.checkIn, b.checkOut)).total })),
    threads: makeThreads(),
    recent: ['Lisbon', 'Cornwall'],
  };
};

let state: State = fresh();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof change === 'function' ? change(state) : change) };
  listeners.forEach((l) => l());
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 300);
}

export async function loadStays() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...fresh(), ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // Unreadable storage: start from the sample.
  }
}

export const useStays = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => state
  );

/** Messages from hosts she hasn't seen yet. */
export const unread = (s: State) => s.threads.reduce((n, t) => n + t.messages.filter((m) => m.from === 'host' && m.at > t.readAt).length, 0);

// ── Search ────────────────────────────────────────────────────
export const setDates = (checkIn: Day | null, checkOut: Day | null) => set({ checkIn, checkOut });
export const setGuests = (guests: Guests) => set({ guests });
export function rememberPlace(q: string) {
  const t = q.trim();
  if (t.length < 2) return;
  set((s) => ({ recent: [t, ...s.recent.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 5) }));
}

export const toggleSaved = (id: string) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved] }));

// ── Booking ───────────────────────────────────────────────────
/** Books the stay for the chosen dates (sample: no payment is taken). */
export function book(stayId: string) {
  const s = state;
  const st = stay(stayId);
  if (!st || !s.checkIn || !s.checkOut) return null;
  const b: Booking = {
    id: `b${Date.now().toString(36)}`,
    stayId,
    checkIn: s.checkIn,
    checkOut: s.checkOut,
    guests: s.guests,
    total: quote(st, nightsBetween(s.checkIn, s.checkOut)).total,
    code: bookingCode(),
    bookedAt: new Date().toISOString(),
  };
  const now = new Date().toISOString();
  const note = { id: `m${Date.now().toString(36)}`, from: 'host' as const, text: `Hi! Thanks for booking ${st.title}. Let me know if you need anything before you arrive.`, at: now };
  set((x) => {
    const there = x.threads.find((t) => t.stayId === stayId);
    const threads = there ? x.threads.map((t) => (t.id === there.id ? { ...t, messages: [...t.messages, note] } : t)) : [{ id: `t${Date.now().toString(36)}`, stayId, readAt: '', messages: [note] }, ...x.threads];
    return { bookings: [b, ...x.bookings], threads };
  });
  return b.id;
}

export const cancelBooking = (id: string) => set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) }));

// ── Messages ──────────────────────────────────────────────────
/** Opens (or starts) the chat with a stay's host. */
export function threadFor(stayId: string) {
  const there = state.threads.find((t) => t.stayId === stayId);
  if (there) return there.id;
  const id = `t${Date.now().toString(36)}`;
  set((s) => ({ threads: [{ id, stayId, readAt: new Date().toISOString(), messages: [] }, ...s.threads] }));
  return id;
}

export function sendMessage(threadId: string, text: string) {
  const t = state.threads.find((x) => x.id === threadId);
  const host = t ? stay(t.stayId)?.host.name ?? 'Your host' : 'Your host';
  const mine = { id: `m${Date.now().toString(36)}`, from: 'me' as const, text: text.trim(), at: new Date().toISOString() };
  set((s) => ({ threads: s.threads.map((x) => (x.id === threadId ? { ...x, messages: [...x.messages, mine], readAt: mine.at } : x)) }));
  // The sample host answers after a moment.
  setTimeout(() => {
    const reply = { id: `m${Date.now().toString(36)}r`, from: 'host' as const, text: hostReply(text, host), at: new Date().toISOString() };
    set((s) => ({ threads: s.threads.map((x) => (x.id === threadId ? { ...x, messages: [...x.messages, reply] } : x)) }));
  }, 1800);
}

export const markRead = (threadId: string) =>
  set((s) => ({ threads: s.threads.map((t) => (t.id === threadId ? { ...t, readAt: new Date().toISOString() } : t)) }));

export const resetStays = () => set(fresh());
