import type { AcceptRule, Exercise, QuizOption, Rng } from '../core/index.js';

export function pick<T>(arr: T[], r: Rng): T { return arr[Math.floor(r() * arr.length)]; }
export function shuffled<T>(arr: T[], r: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

export const WHITE: Record<string, number> = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71 };
/** Rainbow colour for each white-key name, used for learners who read little. */
export const COLORS: Record<string, string> = { C: '#ff5a5f', D: '#ff9f43', E: '#ffd93d', F: '#3ecf8e', G: '#4ea1ff', A: '#a56cff', B: '#ff7bd5' };
export const HAND_COLORS = { R: '#ff9f43', L: '#4ea1ff' } as const;
export const FINGER_NAMES: Record<number, string> = { 1: 'Thumb', 2: 'Pointer', 3: 'Middle', 4: 'Ring', 5: 'Pinky' };

export const GROUP_CLUE: Record<string, string> = {
  C: 'the white key just left of the two black keys',
  D: 'the white key in the middle of the two black keys',
  E: 'the white key just right of the two black keys',
  F: 'the white key just left of the three black keys',
  G: 'the white key between the first and second of the three black keys',
  A: 'the white key between the second and third of the three black keys',
  B: 'the white key just right of the three black keys'
};

export const KID_CLUE: Record<string, string> = {
  C: 'Find the key called *C*! The C key is just left of the TWO black keys. Can you press it?',
  D: 'Find the key called *D*! The D key is in the MIDDLE of the two black keys. Can you press it?',
  E: 'Find the key called *E*! The E key is just right of the TWO black keys. Can you press it?',
  F: 'Find the key called *F*! The F key is just left of the THREE black keys. Can you press it?',
  G: 'Find the key called *G*! The G key is in the MIDDLE of the three black keys. Can you press it?',
  A: 'Find the key called *A*! The A key is in the MIDDLE of the three black keys, on the right. Can you press it?',
  B: 'Find the key called *B*! The B key is just right of the THREE black keys. Can you press it?'
};

/** Multiple choice with the correct answer placed at a random position. */
export function choice(prompt: string, kid: string | null, right: string, wrong: string[], r: Rng, extra?: Partial<Exercise>): Exercise {
  const all = shuffled([{ text: right, ok: true }].concat(wrong.map(w => ({ text: w, ok: false }))), r);
  return {
    type: 'quiz', qtype: 'choice', prompt, kid: kid || prompt, voice: kid || prompt,
    options: all.map(o => ({ text: o.text })), correct: all.findIndex(o => o.ok), ...extra
  };
}

/** Choice where each option carries its own sound or block pattern; `correct` indexes `opts`. */
export function choiceOpts(prompt: string, kid: string | null, opts: QuizOption[], correct: number, r: Rng, extra?: Partial<Exercise>): Exercise {
  const idx = shuffled(opts.map((_, i) => i), r);
  return {
    type: 'quiz', qtype: 'choice', prompt, kid: kid || prompt, voice: kid || prompt,
    options: idx.map(i => opts[i]), correct: idx.indexOf(correct), ...extra
  };
}

/** Tap a key on the on-screen piano. */
export function tap(prompt: string, kid: string | null, accept: AcceptRule, kb: { lo: number; hi: number }, extra?: Partial<Exercise>): Exercise {
  return { type: 'quiz', qtype: 'tap', prompt, kid: kid || prompt, voice: kid || prompt, accept, kb, ...extra };
}
