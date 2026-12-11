import type { Profile } from '../../core/index.js';
import { focusWords, parseFocus } from '../speech.js';
import { isKid } from '../state.js';
import { esc } from '../util.js';

/** Bobo the bear, drawn in SVG so he looks the same on every phone. */
export function bear(size = 72): string {
  return '<svg class="bear" width="' + size + '" height="' + size + '" viewBox="0 0 64 64" role="img" aria-label="Bobo the bear"><circle cx="14" cy="14" r="9" fill="#B9794A"/><circle cx="50" cy="14" r="9" fill="#B9794A"/><circle cx="32" cy="36" r="24" fill="#D9955F"/><ellipse cx="32" cy="44" rx="11" ry="8.5" fill="#F6D9B8"/><circle cx="23" cy="31" r="3.2" fill="#1B1F3B"/><circle cx="41" cy="31" r="3.2" fill="#1B1F3B"/><ellipse cx="32" cy="40" rx="4" ry="3" fill="#1B1F3B"/><path d="M27 47q5 4 10 0" stroke="#1B1F3B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
}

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
  return '<div class="guide" data-a="hearagain"><span class="mascot">' + bear(64) + '</span><div class="bubble"><div class="bigwords">' + big + '</div><div class="caption">' + focusHTML(text) + '</div></div></div>';
}

/** Button label: a picture for kids, words for readers. */
export function bt(p: Profile | null, icon: string, text: string): string {
  return isKid(p) ? '<span class="icobtn">' + icon + '</span>' : text;
}
