import type { Age } from './types.js';

export function expectedOnsets(beatOffsets: number[], beatMs: number, startMs: number): number[] {
  return beatOffsets.map(b => startMs + b * beatMs);
}

export function patternOffsets(pattern: number[]): number[] {
  const out: number[] = [];
  let c = 0;
  pattern.forEach(d => { out.push(c); c += d; });
  return out;
}

export interface TimingScore {
  hits: number; total: number; extra: number; avgOffsetMs: number; accuracy: number; label: string;
}

export function scoreTiming(expected: number[], played: number[], tolMs: number): TimingScore {
  const used = expected.map(() => false);
  let hits = 0;
  let extra = 0;
  const offs: number[] = [];
  played.forEach(p => {
    let best = -1;
    let bd = Infinity;
    for (let k = 0; k < expected.length; k++) {
      if (used[k]) continue;
      const d = Math.abs(p - expected[k]);
      if (d < bd) { bd = d; best = k; }
    }
    if (best >= 0 && bd <= tolMs) { used[best] = true; hits++; offs.push(p - expected[best]); } else { extra++; }
  });
  const total = expected.length;
  const avg = offs.length ? offs.reduce((a, b) => a + b, 0) / offs.length : 0;
  const accuracy = Math.max(0, Math.min(1, hits / total - 0.1 * extra));
  const label = avg > tolMs * 0.4 ? 'a little late' : (avg < -tolMs * 0.4 ? 'a little early' : 'right on the beat');
  return { hits, total, extra, avgOffsetMs: avg, accuracy, label };
}

/** How far off the beat still counts as on time, as a fraction of one beat. */
export function toleranceBeats(age: Age): number {
  return age === '4-7' ? 0.4 : (age === '8-12' ? 0.33 : 0.28);
}
