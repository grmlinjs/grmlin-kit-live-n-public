// The models the picker offers. Sample names: put your own here, with the id
// your server expects (lib/chat/send.ts sends it with every message).
export type Model = { id: string; name: string; detail: string };

export const MODELS: Model[] = [
  { id: 'fast', name: 'Fast', detail: 'Quick answers for everyday questions' },
  { id: 'smart', name: 'Smart', detail: 'Thinks longer, better at hard problems' },
  { id: 'creative', name: 'Creative', detail: 'Ideas, stories and rewrites' },
];

export const DEFAULT_MODEL = 'smart';

export const modelName = (id: string) => MODELS.find((m) => m.id === id)?.name ?? id;
