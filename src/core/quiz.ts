import { isWhite, mod12 } from './notes.js';
import type { AcceptRule } from './types.js';

/** Does a tapped note satisfy a quiz rule? */
export function checkAccept(a: AcceptRule, note: number): boolean {
  switch (a.mode) {
    case 'any': return true;
    case 'black': return !isWhite(note);
    case 'white': return isWhite(note);
    case 'range': return note >= a.lo && note <= a.hi;
    case 'pc': return a.pcs.indexOf(mod12(note)) >= 0;
    case 'note': return note === a.note;
  }
}
