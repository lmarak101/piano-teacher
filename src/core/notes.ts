/** Note numbers use MIDI: 60 = middle C. */
const PC = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const WHITE_DN: Record<number, number> = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };

export function mod12(m: number): number { return ((m % 12) + 12) % 12; }
export function noteName(m: number): string { return PC[mod12(m)] + (Math.floor(m / 12) - 1); }
export function pcName(m: number): string { return PC[mod12(m)]; }
export function isWhite(m: number): boolean { return Object.prototype.hasOwnProperty.call(WHITE_DN, mod12(m)); }

/** Diatonic step number counted from C(-1); used to place notes on a staff. */
export function diatonic(m: number): number {
  const pc = mod12(m);
  const base = isWhite(m) ? WHITE_DN[pc] : WHITE_DN[pc - 1];
  return (Math.floor(m / 12) - 1) * 7 + base;
}
