import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { makeSample, type BankData } from '@/lib/bank/sample';
import type { BankCard, CardControls, NotificationType, PaymentRequest, Recipient, Transaction } from '@/lib/bank/types';

// Everything the banking screens show, kept on the phone (AsyncStorage) so
// a freeze, a transfer or a new card is still there after closing the app.
// UI only: replace these functions with calls to your own server.

export type NotificationPrefs = Record<
  'transactions' | 'received' | 'lowBalance' | 'security' | 'statements' | 'offers',
  boolean
>;

type State = BankData & {
  signedIn: boolean;
  balanceHidden: boolean;
  language: string;
  appLock: boolean;
  notificationPrefs: NotificationPrefs;
  /** The account you're using (Profile → Switch account). */
  accountId: 'personal' | 'business';
};

const KEY = 'grmlin.bank';
const fresh = (): State => ({
  ...makeSample(),
  signedIn: true,
  balanceHidden: false,
  language: 'en',
  appLock: false,
  accountId: 'personal',
  notificationPrefs: {
    transactions: true,
    received: true,
    lowBalance: true,
    security: true,
    statements: false,
    offers: false,
  },
});

let state: State = fresh();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof change === 'function' ? change(state) : change) };
  listeners.forEach((l) => l());
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, 300);
}

export async function loadBank() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...fresh(), ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    // Unreadable storage: start from the sample.
  }
}

export function useBank() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state
  );
}

/** Put the sample data back (Settings → Reset sample data). */
export function resetBank() {
  set({ ...fresh(), signedIn: state.signedIn });
}

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// ── Session ───────────────────────────────────────────────────
export const signIn = () => set({ signedIn: true });
export const signOut = () => set({ signedIn: false });

// ── Preferences ───────────────────────────────────────────────
export const toggleBalanceHidden = () => set((s) => ({ balanceHidden: !s.balanceHidden }));
export const setLanguage = (language: string) => set({ language });
export const setAppLock = (appLock: boolean) => set({ appLock });
export const setAccount = (accountId: State['accountId']) => set({ accountId });
export const setNotificationPref = (key: keyof NotificationPrefs, on: boolean) =>
  set((s) => ({ notificationPrefs: { ...s.notificationPrefs, [key]: on } }));

// ── Cards ─────────────────────────────────────────────────────
const updateCard = (id: string, fn: (c: BankCard) => BankCard) =>
  set((s) => ({ cards: s.cards.map((c) => (c.id === id ? fn(c) : c)) }));

export const setFrozen = (id: string, frozen: boolean) => updateCard(id, (c) => ({ ...c, frozen }));
export const setControl = (id: string, key: keyof CardControls, on: boolean) =>
  updateCard(id, (c) => ({ ...c, controls: { ...c.controls, [key]: on } }));

export function addCard(card: Omit<BankCard, 'id' | 'frozen' | 'controls' | 'pin' | 'tone'>) {
  const tone = (['green', 'ink', 'sky'] as const)[state.cards.length % 3]!;
  const id = uid('c');
  set((s) => ({
    cards: [
      ...s.cards,
      {
        ...card,
        id,
        tone,
        pin: String(1000 + Math.floor(Math.random() * 9000)),
        frozen: false,
        controls: { online: true, stripe: false, contactless: true, chip: true, wallet: true, atm: false },
      },
    ],
  }));
  return id;
}

// ── Limits ────────────────────────────────────────────────────
export const setLimit = (which: 'daily' | 'monthly', limitCents: number) =>
  set((s) => ({ limits: { ...s.limits, [which]: { ...s.limits[which], limitCents } } }));

// ── Recipients ────────────────────────────────────────────────
export function addRecipient(r: Omit<Recipient, 'id' | 'recent'>) {
  const id = uid('r');
  set((s) => ({ recipients: [{ ...r, id, recent: true }, ...s.recipients] }));
  return id;
}

export const deleteRecipient = (id: string) =>
  set((s) => ({ recipients: s.recipients.filter((r) => r.id !== id) }));

// ── Money ─────────────────────────────────────────────────────
/** Send money: the balance drops and a transaction appears. Returns its id. */
export function sendMoney({
  recipientId,
  amountCents,
  reason,
}: {
  recipientId: string;
  amountCents: number;
  reason: string;
}) {
  const r = state.recipients.find((x) => x.id === recipientId);
  const id = uid('t');
  const transaction: Transaction = {
    id,
    title: r?.name ?? 'Transfer',
    amountCents: -amountCents,
    method: 'Bank transfer',
    at: new Date().toISOString(),
    category: 'Transfers',
    recipientId,
    reason,
    status: 'completed',
    reference: `GRM${Math.floor(Date.now() / 1000) % 100000}`,
  };
  set((s) => ({
    transactions: [transaction, ...s.transactions],
    account: { ...s.account, balanceCents: s.account.balanceCents - amountCents },
    limits: { ...s.limits, daily: { ...s.limits.daily, usedCents: s.limits.daily.usedCents + amountCents } },
    recipients: s.recipients.map((x) => (x.id === recipientId ? { ...x, recent: true } : x)),
  }));
  return id;
}

/** Ask someone for money. Returns the request's id. */
export function requestMoney({
  recipientId,
  amountCents,
  reason,
}: {
  recipientId: string;
  amountCents: number;
  reason: string;
}) {
  const r = state.recipients.find((x) => x.id === recipientId);
  const id = uid('q');
  const request: PaymentRequest = {
    id,
    recipientId,
    name: r?.name ?? 'Someone',
    amountCents,
    description: reason,
    due: new Date(Date.now() + 7 * 86_400_000).toISOString(),
    status: 'pending',
    direction: 'out',
  };
  set((s) => ({ requests: [request, ...s.requests] }));
  return id;
}

// ── Notifications ─────────────────────────────────────────────
export const markRead = (id: string) =>
  set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
export const markAllRead = (type?: NotificationType) =>
  set((s) => ({
    notifications: s.notifications.map((n) => (!type || n.type === type ? { ...n, read: true } : n)),
  }));
