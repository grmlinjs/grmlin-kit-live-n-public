import type { Words } from '@/lib/fit/types';

// The messages that pop up over the app, in her own voice: things she says
// to herself, not things an app tells her. She can keep her favourites and
// add her own (Me → My words).

const w = (kind: Words['kind'], list: string[], prefix: string): Words[] => list.map((text, i) => ({ id: `${prefix}${i + 1}`, text, kind }));

export const WORDS: Words[] = [
  ...w(
    'everyday',
    [
      'I deserve to be fit and healthy.',
      'One day at a time.',
      "I'm doing this for me.",
      'Progress, not perfect.',
      'My body is doing its best for me. I can do my best for it.',
      'Small steps still move me forward.',
      'I choose how I feel about today.',
      "I'm stronger than I was a month ago.",
      'I am worth the effort.',
      "Every walk counts. Every glass of water counts. I count.",
      "I don't have to be fast. I just have to keep going.",
      'I treat my body like someone I love.',
      'Healthy is a feeling, not a number.',
      "I'm building a life, not following a diet.",
      'I keep the promises I make to myself.',
      'I can do hard things. I have before.',
      'I am becoming the woman I want to be.',
      'Today is a good day to look after me.',
    ],
    'e'
  ),
  ...w(
    'hard',
    [
      'A hard day is not a lost day.',
      'I can start again at the next meal.',
      "One slip doesn't undo all my work.",
      "I'm allowed to rest. I'm not allowed to give up on me.",
      "I don't need a perfect day. I need to show up.",
      'Feelings pass. My goal stays.',
      'I am kind to myself today.',
      'Tomorrow is a fresh page, and so is the next hour.',
      "Slow progress is still progress.",
      "I've got through every hard day so far.",
    ],
    'h'
  ),
  ...w(
    'win',
    [
      "That's me showing up for myself.",
      'Logged. Proud of me.',
      'Another promise kept.',
      'This is how change happens: one small thing at a time.',
      'Look at me go.',
      'Done. My future self will thank me.',
    ],
    'w'
  ),
];

/** Small things to do on a hard day. Any one of them counts. */
export const HARD_DAY_STEPS = [
  { title: 'Drink a glass of water', detail: 'Right now. It helps more than you think.' },
  { title: 'Go for a 10-minute walk', detail: 'Round the block is enough.' },
  { title: 'Eat your next meal with protein', detail: 'It keeps you full and steady.' },
  { title: 'Read your why', detail: 'Remember why you started.' },
  { title: 'Get to bed a little earlier', detail: 'Tired days feel harder than they are.' },
];
