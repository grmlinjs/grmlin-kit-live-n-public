import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { DEFAULT_MODEL } from '@/lib/chat/models';
import { streamReply } from '@/lib/chat/send';

export { groupByDay } from '@/lib/chat/group';

// Conversations, kept on the phone (AsyncStorage). Swap for your server's
// storage when you connect one; screens only use the functions below.

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** A photo the person attached (a local file address). */
  image?: string;
  /** The reply was stopped before it finished. */
  stopped?: boolean;
  /** The reply failed. */
  failed?: boolean;
};

export type Chat = {
  id: string;
  title: string;
  model: string;
  updatedAt: number;
  messages: Message[];
};

type State = {
  chats: Chat[];
  currentId: string | null;
  /** The model for new chats (Settings → Chat). */
  defaultModel: string;
  /** The id of the reply being typed out, if any. */
  streamingId: string | null;
};

const KEY = 'grmlin.chats';
let state: State = { chats: [], currentId: null, defaultModel: DEFAULT_MODEL, streamingId: null };
let controller: AbortController | null = null;
const listeners = new Set<() => void>();

function set(change: Partial<State>, save = true) {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
  if (save) persist();
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function persist() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const { chats, defaultModel } = state;
    AsyncStorage.setItem(KEY, JSON.stringify({ chats, defaultModel })).catch(() => {});
  }, 400);
}

/** Read saved chats at launch (app/_layout.tsx). */
export async function loadChats() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Pick<State, 'chats' | 'defaultModel'>;
      set({ chats: saved.chats ?? [], defaultModel: saved.defaultModel ?? DEFAULT_MODEL }, false);
    }
  } catch {
    // Unreadable storage: start empty.
  }
}

export function useChats() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state
  );
}

export const currentChat = (s: State = state) => s.chats.find((c) => c.id === s.currentId) ?? null;

const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** A chat's title: its first message, cut to a line. */
const titleFrom = (text: string) => {
  const line = text.trim().split('\n')[0] ?? '';
  return line.length > 42 ? `${line.slice(0, 40).trimEnd()}…` : line || 'Photo';
};

function updateChat(chatId: string, fn: (c: Chat) => Chat) {
  set({ chats: state.chats.map((c) => (c.id === chatId ? fn(c) : c)) });
}

export function newChat() {
  stop();
  set({ currentId: null });
}

export function openChat(chatId: string) {
  stop();
  set({ currentId: chatId });
}

/** The model of the open chat, or the default for a new one. */
export function setModel(model: string) {
  const chat = currentChat();
  if (chat) updateChat(chat.id, (c) => ({ ...c, model }));
  else set({ defaultModel: model });
}

export function setDefaultModel(model: string) {
  set({ defaultModel: model });
}

export async function send(text: string, image?: string) {
  if (state.streamingId || (!text.trim() && !image)) return;
  let chat = currentChat();
  const userMessage: Message = { id: id(), role: 'user', text: text.trim(), image };
  if (!chat) {
    chat = { id: id(), title: titleFrom(text), model: state.defaultModel, updatedAt: Date.now(), messages: [] };
    set({ chats: [chat, ...state.chats], currentId: chat.id });
  }
  updateChat(chat.id, (c) => ({ ...c, updatedAt: Date.now(), messages: [...c.messages, userMessage] }));
  await reply(chat.id);
}

async function reply(chatId: string) {
  const chat = state.chats.find((c) => c.id === chatId);
  if (!chat) return;
  const answer: Message = { id: id(), role: 'assistant', text: '' };
  updateChat(chatId, (c) => ({ ...c, messages: [...c.messages, answer] }));
  set({ streamingId: answer.id }, false);
  controller = new AbortController();

  const patch = (change: Partial<Message>) =>
    updateChat(chatId, (c) => ({
      ...c,
      messages: c.messages.map((m) => (m.id === answer.id ? { ...m, ...change } : m)),
    }));

  let text = '';
  try {
    await streamReply({
      model: chat.model,
      messages: chat.messages.map(({ role, text }) => ({ role, text })),
      signal: controller.signal,
      onToken: (t) => {
        text += t;
        patch({ text });
      },
    });
  } catch (error) {
    const stopped = error instanceof Error && error.name === 'AbortError';
    patch(stopped ? { stopped: true } : { failed: true });
  } finally {
    controller = null;
    set({ streamingId: null });
  }
}

/** Stop the reply being typed out. What arrived so far stays. */
export function stop() {
  controller?.abort();
}

/** Ask again: replaces the last reply. */
export async function regenerate() {
  const chat = currentChat();
  if (!chat || state.streamingId) return;
  const lastUser = chat.messages.map((m) => m.role).lastIndexOf('user');
  if (lastUser === -1) return;
  updateChat(chat.id, (c) => ({ ...c, messages: c.messages.slice(0, lastUser + 1) }));
  await reply(chat.id);
}

export function deleteChat(chatId: string) {
  if (state.currentId === chatId) stop();
  set({
    chats: state.chats.filter((c) => c.id !== chatId),
    currentId: state.currentId === chatId ? null : state.currentId,
  });
}

export function deleteAllChats() {
  stop();
  set({ chats: [], currentId: null });
}
