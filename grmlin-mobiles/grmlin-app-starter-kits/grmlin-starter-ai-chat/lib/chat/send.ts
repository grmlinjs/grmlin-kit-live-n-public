// ============================================================
// Where replies come from. THE ONE FILE TO SWAP for a real AI.
// ============================================================
// This starter is UI only: replies are samples, typed out word by word so the
// app feels real. To connect a real model, replace streamReply() with a call to
// YOUR server, which holds the API key and streams the reply back:
//
//   const res = await fetch('https://your-server.com/api/chat', {
//     method: 'POST', signal,
//     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//     body: JSON.stringify({ model, messages }),
//   });
//   // read res.body and call onToken(chunk) for each piece
//
// Never put an AI provider's API key in the app: anyone can pull it out of
// the downloaded app and spend your money.
// ============================================================

import type { Message } from '@/lib/chat/store';

type Args = {
  model: string;
  messages: Pick<Message, 'role' | 'text'>[];
  signal: AbortSignal;
  onToken: (text: string) => void;
};

const SAMPLES: { match: RegExp; reply: string }[] = [
  {
    match: /lisbon|weekend|trip|travel/i,
    reply: `Here's a relaxed weekend in **Lisbon** that keeps costs down:

**Saturday**
- Morning: walk Alfama and catch the view from *Miradouro de Santa Luzia*
- Lunch: a *prato do dia* (set lunch) for about €10
- Afternoon: tram 28, then sunset at *Miradouro da Senhora do Monte*

**Sunday**
- Belém: the monastery outside is free, and a pastel de nata is €1.50
- Evening: LX Factory for food stalls and music

**Tips**
1. Get a Viva Viagem card for trams and the metro
2. Most museums are free on Sunday mornings for residents, so check before you go

Want me to add places to stay?`,
  },
  {
    match: /mortgage|loan|interest/i,
    reply: `A **mortgage** is a loan to buy a home, paid back monthly over many years.

- **The amount you borrow** is the price minus your deposit
- **Interest** is what the bank charges for lending it
- **The term** is how long you take to pay it back, often 25 to 30 years

Each payment covers some interest and some of the loan. Early on it's mostly interest; later it's mostly the loan.

> If you stop paying, the bank can take the home, because it's the security for the loan.

Shall I work through an example with real numbers?`,
  },
  {
    match: /email|day off|manager/i,
    reply: `**Subject:** Day off on Friday 14th

Hi Sam,

Could I take Friday the 14th off? My work for that week will be finished by Thursday, and Alex has agreed to cover anything urgent.

Thanks,
Ada

Want it more formal, or shorter?`,
  },
  {
    match: /recipe|dinner|cook|fridge/i,
    reply: `**Spinach and egg fried rice** (15 minutes, serves 2)

1. Fry a chopped garlic clove in a spoon of oil for 30 seconds
2. Add 2 cups of cooked, cold rice and fry until it crackles
3. Push it aside, scramble 3 eggs in the space, then mix through
4. Stir in two handfuls of spinach until it wilts
5. Finish with soy sauce and a little chilli

Cold rice from yesterday works best: fresh rice turns mushy.`,
  },
];

const FALLBACK = `This is a **sample reply**: the starter isn't connected to an AI yet.

To get real answers, open \`lib/chat/send.ts\` and point \`streamReply()\` at your own server. Your server keeps the API key and streams the reply back, and this screen shows it word by word, like this.`;

function pickReply(text: string, model: string) {
  const sample = SAMPLES.find((s) => s.match.test(text));
  const reply = sample?.reply ?? FALLBACK;
  return model === 'fast' ? reply.split('\n\n').slice(0, 2).join('\n\n') : reply;
}

/** Streams a reply into onToken. Resolves when done; rejects with AbortError if stopped. */
export async function streamReply({ model, messages, signal, onToken }: Args) {
  const last = messages.filter((m) => m.role === 'user').at(-1)?.text ?? '';
  const words = pickReply(last, model).split(/(\s+)/);
  // React Native has no DOMException: a plain error named AbortError.
  const stopped = () => Object.assign(new Error('Stopped'), { name: 'AbortError' });
  const pause = (ms: number) =>
    new Promise<void>((resolve, reject) => {
      const t = setTimeout(resolve, ms);
      signal.addEventListener('abort', () => {
        clearTimeout(t);
        reject(stopped());
      });
    });

  await pause(500); // "thinking"
  for (const w of words) {
    if (signal.aborted) throw stopped();
    onToken(w);
    await pause(w.trim() ? 28 : 0);
  }
}
