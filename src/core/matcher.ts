import { mod12 } from './notes.js';
import type { Exercise } from './types.js';

export type MatchStatus =
  | { status: 'done'; gaveUp?: undefined }
  | { status: 'correct'; index: number; played: number; expected: number; gaveUp?: undefined }
  | { status: 'wrong'; index: number; played: number; expected: number; misses: number; gaveUp: boolean };

export interface MatchResult { done: boolean; misses: number; accuracy: number; progress: number; quality: number }

export interface Matcher {
  next(): number | null;
  feed(note: number): MatchStatus;
  result(): MatchResult;
  shift(): number;
}

/**
 * Accepts the right notes in order. For small keyboards the whole phrase may be played in a
 * different octave: the first note fixes the shift, later notes must follow it.
 */
export function createMatcher(ex: Pick<Exercise, 'targets' | 'pitchClassOnly' | 'maxMisses'>): Matcher {
  const t = ex.targets ?? [];
  let i = 0;
  let misses = 0;
  let shift: number | null = null;
  const limit = ex.maxMisses != null ? ex.maxMisses : (t.length === 1 ? 3 : t.length + 3);

  function ok(note: number, exp: number): boolean {
    if (ex.pitchClassOnly) return mod12(note) === mod12(exp);
    if (shift === null) { const d = note - exp; return d % 12 === 0 && Math.abs(d) <= 36; }
    return note - exp === shift;
  }

  return {
    next: () => (i < t.length ? t[i] : null),
    feed(note) {
      if (i >= t.length) return { status: 'done' };
      const exp = t[i];
      if (ok(note, exp)) {
        if (!ex.pitchClassOnly && shift === null) shift = note - exp;
        i++;
        return i === t.length
          ? { status: 'done' }
          : { status: 'correct', index: i, played: note, expected: exp };
      }
      misses++;
      return { status: 'wrong', index: i, played: note, expected: exp, misses, gaveUp: misses >= limit };
    },
    result() {
      const accuracy = t.length / (t.length + misses);
      const progress = i / t.length;
      return { done: i >= t.length, misses, accuracy, progress, quality: accuracy * progress };
    },
    shift: () => shift || 0
  };
}
