import type { Chat } from '@/lib/chat/store';

/** Today / Yesterday / Earlier, newest first: the side menu's groups. */
export function groupByDay(chats: Chat[], now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const day = 86_400_000;
  const groups: { title: string; chats: Chat[] }[] = [
    { title: 'Today', chats: [] },
    { title: 'Yesterday', chats: [] },
    { title: 'Earlier', chats: [] },
  ];
  for (const c of [...chats].sort((a, b) => b.updatedAt - a.updatedAt)) {
    const g = c.updatedAt >= start ? 0 : c.updatedAt >= start - day ? 1 : 2;
    groups[g]!.chats.push(c);
  }
  return groups.filter((g) => g.chats.length);
}
