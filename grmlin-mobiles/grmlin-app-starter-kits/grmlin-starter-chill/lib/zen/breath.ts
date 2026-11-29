import type { Phase } from '@/lib/zen/data';

/**
 * Where a breathing session is at `elapsed` seconds (tests/zen.test.ts):
 * which phase, its index, and the seconds left in it. Phases loop.
 */
export function phaseAt(phases: Phase[], elapsed: number) {
  const cycle = phases.reduce((a, p) => a + p.seconds, 0);
  let t = ((elapsed % cycle) + cycle) % cycle;
  for (let i = 0; i < phases.length; i++) {
    const p = phases[i]!;
    if (t < p.seconds) return { phase: p, index: i, left: p.seconds - t };
    t -= p.seconds;
  }
  return { phase: phases[0]!, index: 0, left: phases[0]!.seconds };
}
