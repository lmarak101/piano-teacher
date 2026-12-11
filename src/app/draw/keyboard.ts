import * as E from '../../core/index.js';
import { COLORS } from '../../content/index.js';
import type { Exercise, Hand, Profile } from '../../core/index.js';
import { tone } from '../audio.js';
import { emit } from '../input.js';
import { isKid } from '../state.js';
import { HAND_EXTRA, dropHand, handLayer, handPress } from './guidehand.js';

export interface KbOpts {
  /** Keys outlined as the thing to press. */
  light?: number[];
  /** Coloured bands under groups of keys (e.g. left hand blue, right hand orange). */
  zones?: { lo: number; hi: number; color: string }[];
  /** Always show note letters. */
  labels?: boolean;
  /** Finger-number badges: note -> { t: text, c: colour }. */
  badges?: Record<number, { t: number | string; c: string }>;
  /** Draw the guide hand over the keys: one finger on each of five keys. */
  hand?: { hand: Hand; fingerNotes: number[] };
}

export function colorOf(m: number): string | null { return COLORS[E.pcName(m)] || null; }

/** SVG of an on-screen piano from note `lo` to `hi`. */
export function keyboardHTML(lo: number, hi: number, p: Profile, opts: KbOpts = {}): string {
  const whites: number[] = [];
  const pos: Record<number, number> = {};
  const colored = p.reading !== 'fluent';
  const letters = p.reading !== 'fluent' || !!opts.labels;
  for (let m = lo; m <= hi; m++) if (E.isWhite(m)) whites.push(m);
  const kw = 40;
  const H = isKid(p) ? 190 : 150;
  const lit = opts.light || [];
  dropHand();
  const extra = opts.hand ? HAND_EXTRA : 0;
  let s = '<svg viewBox="0 0 ' + (whites.length * kw) + ' ' + (H + extra) + '" xmlns="http://www.w3.org/2000/svg">';

  whites.forEach((n, i) => {
    pos[n] = i * kw;
    s += '<rect class="k-w' + (lit.indexOf(n) >= 0 ? ' k-target' : '') + '" data-note="' + n + '" x="' + (i * kw) + '" y="0" width="' + kw + '" height="' + H + '"/>';
    (opts.zones || []).forEach(z => {
      if (n >= z.lo && n <= z.hi) s += '<rect x="' + (i * kw + 1) + '" y="' + (H * 0.62) + '" width="' + (kw - 2) + '" height="' + (H * 0.38 - 1) + '" fill="' + z.color + '" opacity=".35" style="pointer-events:none"/>';
    });
    const col = colorOf(n);
    if (colored && col) s += '<rect x="' + (i * kw + 2) + '" y="' + (H - 34) + '" width="' + (kw - 4) + '" height="30" rx="5" fill="' + col + '" style="pointer-events:none"/>';
    if (letters) s += '<text x="' + (i * kw + kw / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + (colored && col ? '#222' : '#666') + '" style="pointer-events:none">' + E.pcName(n) + '</text>';
    else if (E.pcName(n) === 'C') s += '<text x="' + (i * kw + kw / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#666" style="pointer-events:none">C</text>';
  });

  for (let m = lo; m <= hi; m++) {
    if (!E.isWhite(m) && pos[m - 1] != null) {
      s += '<rect class="k-b' + (lit.indexOf(m) >= 0 ? ' k-target' : '') + '" data-note="' + m + '" x="' + (pos[m - 1] + kw * 0.66) + '" y="0" width="' + (kw * 0.64) + '" height="' + (H * 0.6) + '" rx="3"/>';
    }
  }

  const badges = opts.badges || {};
  Object.keys(badges).forEach(k => {
    const note = Number(k);
    if (pos[note] == null) return;
    const cx = pos[note] + kw / 2;
    const cy = H - 56;
    const b = badges[note];
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="' + b.c + '" stroke="#222" stroke-width="1.5" style="pointer-events:none"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#111" style="pointer-events:none">' + b.t + '</text>';
  });
  if (opts.hand && pos[opts.hand.fingerNotes[0]] != null) s += handLayer(opts.hand.hand, opts.hand.fingerNotes, pos[opts.hand.fingerNotes[0]], kw, H);
  return s + '</svg>';
}

/** Which octaves of keys to draw for an exercise. */
export function kbRange(ex: Exercise, p: Profile): [number, number] {
  const ts = ex.targets && ex.targets.length ? ex.targets : [60];
  let lo = Math.floor(Math.min(...ts) / 12) * 12;
  const oct = isKid(p) ? 1 : 2;
  if (ex.type === 'rhythm' || (ex.type === 'find' && ex.pitchClassOnly)) lo = 60;
  let hi = lo + 12 * oct;
  const mx = Math.max(...ts);
  while (hi < mx) hi += 12;
  return [lo, hi];
}

/* ---- highlighting and the pointing finger ---- */
type KeyEl = SVGRectElement & { _f?: HTMLElement | null };

function placeFinger(root: HTMLElement, el: KeyEl): void {
  if (el._f || root.querySelector('svg g[id^="gh"]')) return; // the guide hand already shows where to press
  const rr = root.getBoundingClientRect();
  const kr = el.getBoundingClientRect();
  if (!kr.width) return;
  const f = document.createElement('div');
  f.className = 'finger';
  f.textContent = '👆';
  f.style.left = (kr.left - rr.left + kr.width / 2) + 'px';
  f.style.top = (kr.bottom - rr.top - 14) + 'px';
  root.appendChild(f);
  el._f = f;
}
function dropFinger(el: KeyEl): void { if (el._f) { el._f.remove(); el._f = null; } }

/** Add a class to one key. 'k-target' ("press this one") also shows the pointing finger. */
export function lightKey(root: HTMLElement, note: number, cls: string, ms?: number): void {
  const r = root.querySelector<KeyEl>('rect[data-note="' + note + '"]');
  if (!r) return;
  r.classList.add(cls);
  if (cls === 'k-target') { placeFinger(root, r); if (ms) handPress(note, ms); }
  if (ms) setTimeout(() => { r.classList.remove(cls); dropFinger(r); }, ms);
}

export function clearHint(root: HTMLElement): void {
  root.querySelectorAll<KeyEl>('.k-target').forEach(el => { el.classList.remove('k-target'); dropFinger(el); });
  root.querySelectorAll('.finger').forEach(f => f.remove());
}

/** Make the drawn keys playable by touch/mouse. */
export function bindKeys(root: HTMLElement | null): void {
  const svg = root && root.querySelector('svg');
  if (!root || !svg) return;
  const lit = svg.querySelectorAll<KeyEl>('.k-target');
  if (lit.length && lit.length <= 2) lit.forEach(el => placeFinger(root, el));
  svg.addEventListener('pointerdown', e => {
    const target = e.target as Element | null;
    const attr = target && target.getAttribute && target.getAttribute('data-note');
    if (!attr) return;
    e.preventDefault();
    const n = Number(attr);
    tone(n, 0.6);
    lightKey(root, n, 'k-ok', 140);
    emit(n, e.timeStamp > 0 ? e.timeStamp : performance.now());
  });
}
