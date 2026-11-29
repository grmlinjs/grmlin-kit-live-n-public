/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { groupByDay } from '../lib/chat/group';
import { streamReply } from '../lib/chat/send';
import type { Chat } from '../lib/chat/store';

const chat = (id: string, updatedAt: Date): Chat => ({
  id,
  title: id,
  model: 'smart',
  updatedAt: updatedAt.getTime(),
  messages: [],
});

describe('groupByDay', () => {
  const now = new Date(2026, 10, 28, 15, 0);
  it('puts chats under Today, Yesterday and Earlier, newest first, empty groups left out', () => {
    const groups = groupByDay(
      [
        chat('old', new Date(2026, 10, 1)),
        chat('this-morning', new Date(2026, 10, 28, 9)),
        chat('just-now', new Date(2026, 10, 28, 14, 59)),
        chat('last-night', new Date(2026, 10, 27, 23, 30)),
      ],
      now
    );
    expect(groups.map((g) => [g.title, g.chats.map((c) => c.id)])).toEqual([
      ['Today', ['just-now', 'this-morning']],
      ['Yesterday', ['last-night']],
      ['Earlier', ['old']],
    ]);
  });
  it('a chat from just after midnight is today, not yesterday', () => {
    const groups = groupByDay([chat('a', new Date(2026, 10, 28, 0, 1))], now);
    expect(groups[0]!.title).toBe('Today');
  });
});

describe('streamReply (sample replies)', () => {
  it('types out the whole reply, word by word', async () => {
    let text = '';
    let pieces = 0;
    await streamReply({
      model: 'smart',
      messages: [{ role: 'user', text: 'Give me a quick recipe' }],
      signal: new AbortController().signal,
      onToken: (t) => {
        text += t;
        pieces += 1;
      },
    });
    expect(text).toContain('fried rice');
    expect(pieces).toBeGreaterThan(20);
  });

  it('Stop ends it early with an AbortError, keeping what arrived', async () => {
    const controller = new AbortController();
    let text = '';
    setTimeout(() => controller.abort(), 700);
    const result = await streamReply({
      model: 'smart',
      messages: [{ role: 'user', text: 'explain a mortgage' }],
      signal: controller.signal,
      onToken: (t) => (text += t),
    }).catch((e: Error) => e);
    expect((result as Error).name).toBe('AbortError');
    expect(text.length).toBeGreaterThan(0);
    expect(text).not.toContain('real numbers');
  });
});
