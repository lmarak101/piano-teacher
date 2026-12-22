import { isKid, prof } from './state.js';
import { pickRandom } from './util.js';
import { playClip, playClips } from './clips.js';
import type { Profile } from '../core/index.js';

export const PRAISE = ['Yay! Great job! You did it!', 'Wow! Super! You are a star!', 'Hooray! Well done! Great playing!', 'Amazing! You did it, you did it!'];
export const TRYAGAIN = ['Oops! That is okay. Try again. You can do it!', 'Almost! Have another go. You can do it!', 'Nice try! One more time. You can do it!', 'Not that one, but you are close. Try again!'];
export const CUES = ['Your turn!', 'Ready? Here we go!', 'Let us try another one!', 'Off you go!'];
export function praise(): string { return pickRandom(PRAISE); }
export function tryAgain(): string { return pickRandom(TRYAGAIN); }
export function cue(): string { return pickRandom(CUES); }

export interface FocusPart { t: string; focus?: boolean }

/**
 * Splits kid text into plain parts and focus words.
 * Focus words are ALL CAPS words ("LOW") or wrapped in asterisks ("*C*").
 */
const FOCUS_RE = /\*([^*]+)\*|\b([A-Z]{2,}(?: [A-Z]{2,})*)\b/g;
export function parseFocus(text: string): FocusPart[] {
  const parts: FocusPart[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  FOCUS_RE.lastIndex = 0;
  while ((m = FOCUS_RE.exec(text))) {
    if (m.index > last) parts.push({ t: text.slice(last, m.index) });
    parts.push({ t: m[1] || m[2], focus: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ t: text.slice(last) });
  return parts;
}
export function focusWords(text: string): string[] { return parseFocus(text).filter(x => x.focus).map(x => x.t); }
function plain(text: string): string { return text.replace(/\*/g, ''); }

let voiceCache: SpeechSynthesisVoice | null = null;
function bestVoice(): SpeechSynthesisVoice | null {
  if (voiceCache) return voiceCache;
  try {
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    if (!vs.length) return null;
    const pref = vs.find(v => /female|samantha|zira|google uk english female|google us english|aria|jenny/i.test(v.name));
    voiceCache = pref || vs[0];
    return voiceCache;
  } catch { return null; }
}

function utter(text: string, rate: number, pitch: number): void {
  // Never let a voice read punctuation aloud ("exclamation"): drop leading marks and marks-only pieces.
  const t = String(text).replace(/^[\s.,!?;:\-–—]+/, '').replace(/\s+/g, ' ');
  if (!/[A-Za-z0-9]/.test(t)) return;
  const u = new SpeechSynthesisUtterance(t);
  u.lang = 'en-US'; u.rate = rate; u.pitch = pitch; u.volume = 1;
  const v = bestVoice();
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/**
 * Speak a sentence. For kids the focus word is slowed down and lifted so it stands out;
 * the written sentences themselves come back to that word in different ways.
 * `force` speaks even when the learner has the voice switched off (the repeat button).
 */
export function say(text: string | undefined | null, force = false): void {
  const p = prof();
  if (!p || (!p.voice && !force) || !text) return;
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { /* speech not available */ }
  // Kids hear the recorded voice when a clip exists for this exact line; otherwise the browser voice.
  if (isKid(p) && playClip(text, () => speak(text, p))) return;
  speak(text, p);
}

function speak(text: string, p: Profile): void {
  if (!('speechSynthesis' in window)) return;
  try {
    if (!isKid(p)) { utter(plain(text), 1, 1); return; }
    parseFocus(text).forEach(x => {
      const t = x.t.trim();
      if (!t) return;
      if (x.focus) utter(/^[A-G]$/.test(t) ? t : t.toLowerCase(), 0.6, 1.55);
      else utter(t, 0.82, 1.25);
    });
  } catch { /* speech not available */ }
}

/** Short cue plus the key words ("Your turn!" then "C"). Uses clips for every piece, else the browser voice. */
export function sayCue(words: string[]): void {
  const p = prof();
  if (!p || !p.voice) return;
  const c = cue();
  const full = c + ' ' + words.map(w => '*' + w + '*').join(' ');
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch {}
  if (isKid(p) && playClips([c, ...words], () => speak(full, p))) return;
  speak(full, p);
}
