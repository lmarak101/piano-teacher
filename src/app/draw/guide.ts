import type { Profile } from '../../core/index.js';
import { focusWords, parseFocus } from '../speech.js';
import { isKid } from '../state.js';
import { esc } from '../util.js';

/** Sentence with its focus words highlighted. */
function focusHTML(text: string): string {
  return parseFocus(text).map(x => x.focus
    ? '<b class="focus">' + esc(x.t.length > 1 ? x.t.toLowerCase() : x.t) + '</b>'
    : esc(x.t)).join('');
}

/**
 * The bear with a speech bubble. The child sees the focus words big (and hears the sentence);
 * the full sentence is a small caption for the grown-up.
 */
export function guide(text: string): string {
  const fw = focusWords(text);
  const big = fw.length
    ? fw.map(w => '<span class="fchip">' + esc(/^[A-G]$/.test(w) ? w : w.toLowerCase()) + '</span>').join(' ')
    : '<span class="fchip">🔊</span>';
  return '<div class="guide" data-a="hearagain"><span class="mascot">🐻</span><div class="bubble"><div class="bigwords">' + big + '</div><div class="caption">' + focusHTML(text) + '</div></div></div>';
}

/** Button label: a picture for kids, words for readers. */
export function bt(p: Profile | null, icon: string, text: string): string {
  return isKid(p) ? '<span class="icobtn">' + icon + '</span>' : text;
}
