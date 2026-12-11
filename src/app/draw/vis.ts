import type { Profile, Vis } from '../../core/index.js';
import { keyboardHTML } from './keyboard.js';
import { staffHTML } from './staff.js';

/** Blocks whose width shows how long each sound lasts (1 = short, 2 = long, 4 = very long). */
export function blocksHTML(pattern: number[], o: { small?: boolean } = {}): string {
  const u = o.small ? 26 : 46;
  return '<div class="pattern">' + pattern.map(d =>
    '<div style="width:' + (d * u) + 'px' + (o.small ? ';height:26px;font-size:11px' : '') + '">' +
    (o.small ? '' : (d === 1 ? 'short' : (d === 2 ? 'long' : 'very long'))) + '</div>').join('') + '</div>';
}

/** HTML for whatever picture a lesson step or question shows. */
export function visHTML(v: Vis | undefined, p: Profile): string {
  if (!v) return '';
  switch (v.k) {
    case 'kb': return '<div class="kbwrap">' + keyboardHTML(v.lo, v.hi, p, v) + '</div>';
    case 'hands': {
      const one = (h: 'R' | 'L'): string => {
        const notes = h === 'R' ? [60, 62, 64, 65, 67] : [48, 50, 52, 53, 55], lo = notes[0];
        return '<div class="kbwrap handvis">' + keyboardHTML(lo, lo + 12, p, { hand: { hand: h, fingerNotes: notes, neutral: !!v.neutral } }) + '</div>';
      };
      return v.hand === 'both' ? one('L') + one('R') : one(v.hand);
    }
    case 'blocks':
      return '<div class="lessonvis">' + blocksHTML(v.pattern) +
        (v.pattern.length === 1 ? '<div class="mut">' + v.pattern[0] + (v.pattern[0] === 1 ? ' beat' : ' beats') + '</div>' : '') + '</div>';
    case 'staff':
      return '<div class="staffwrap">' + staffHTML({ notes: v.notes, clef: v.clef }, { done: -1, names: !!v.names }, p) + '</div>' +
        (v.kb ? '<div class="kbwrap" style="margin-top:8px">' + keyboardHTML(v.kb.lo, v.kb.hi, p, { labels: true }) + '</div>' : '');
    case 'big': return '<div class="lessonvis big-emoji">' + v.text + '</div>';
    case 'beats': {
      let d = '';
      for (let i = 0; i < (v.count || 4); i++) d += '<i></i>';
      return '<div class="beatwrap"><div class="circle" id="circ">♪</div><div class="beats">' + d + '</div></div>';
    }
  }
}
