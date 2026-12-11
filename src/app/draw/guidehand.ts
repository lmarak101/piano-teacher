import type { Hand } from '../../core/index.js';
import { HAND_COLORS } from '../../content/index.js';

/**
 * The guide hand: a top-down hand drawn over the keyboard, one finger on each key,
 * with the finger that matches a played key dipping down.
 * Geometry is in "design pixels" (a key is 70 wide, thumb on the first of five keys).
 */
const INK = '#1B1F3B', SKIN = '#F7CFA8', NAIL = '#F6B8A6', GOLD = '#FFC83D';

function taper(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): string {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const f = (n: number): string => n.toFixed(1);
  return 'M' + f(x0 + nx * w0) + ',' + f(y0 + ny * w0) + ' L' + f(x1 + nx * w1) + ',' + f(y1 + ny * w1) +
    ' A' + w1 + ',' + w1 + ' 0 0 0 ' + f(x1 - nx * w1) + ',' + f(y1 - ny * w1) + ' L' + f(x0 - nx * w0) + ',' + f(y0 - ny * w0) + ' Z';
}

// finger -> [tip x, tip y, base x, base y, half-width at base, half-width at tip]
const FINGERS: Record<number, [number, number, number, number, number, number]> = {
  2: [125, 436, 150, 610, 22, 16.5],
  3: [195, 416, 198, 588, 22.5, 17],
  4: [265, 430, 246, 604, 22, 16.5],
  5: [335, 502, 292, 642, 19, 14]
};
const BEND: Record<number, number> = { 2: -9, 3: -1, 4: 7, 5: 12 };

/** Design-pixel size of the drawing: x 20..370 is five keys, y 400 is just above the fingertips. */
export const HAND_BOX = { x: 20, w: 350, tipY: 416, bottom: 880 };

/** Markup for one hand in design coordinates. `pressed` is the finger number that is down (1-5). */
export function handMarkup(hand: Hand, pressed: number | null, neutral = false): string {
  const dn = (n: number): number => (pressed === n ? 8 : 0);
  const shapes: string[] = [];
  let det = '';
  const tips: Record<number, [number, number]> = {};
  for (const key of [2, 3, 4, 5]) {
    const n = Number(key);
    const [tx, ty0, bx, by, w0, w1] = FINGERS[n];
    const ty = ty0 + dn(n);
    tips[n] = [tx, ty];
    const mx = (bx + tx) / 2 + BEND[n], my = (by + ty + w1) / 2, wm = (w0 + w1) / 2 + 1;
    shapes.push(taper(bx, by + 30, mx, my, w0, wm), taper(mx, my, tx, ty + w1, wm, w1));
    shapes.push('<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="' + wm.toFixed(1) + '"/>');
    const ang = n < 5 ? -6 : 14;
    det += '<ellipse cx="' + tx + '" cy="' + (ty + w1 + 4) + '" rx="' + (w1 * 0.78).toFixed(1) + '" ry="' + (w1 * 1.15).toFixed(1) +
      '" transform="rotate(' + ang + ' ' + tx + ' ' + (ty + w1 + 4) + ')" fill="' + NAIL + '" stroke="' + INK + '" stroke-width="1.8" opacity=".75"/>';
  }
  const t1: [number, number] = [52, 608 + dn(1)], j: [number, number] = [96, 694], b: [number, number] = [154, 766];
  tips[1] = [52, 590 + dn(1)];
  shapes.push(taper(b[0], b[1], j[0], j[1], 29, 26), taper(j[0], j[1], t1[0], t1[1], 26, 22));
  shapes.push('<circle cx="' + j[0] + '" cy="' + j[1] + '" r="26"/>', '<circle cx="' + t1[0] + '" cy="' + t1[1] + '" r="22"/>', '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="29"/>');
  det += '<ellipse cx="' + (t1[0] - 2) + '" cy="' + (t1[1] - 8) + '" rx="12" ry="16" transform="rotate(-24 ' + t1[0] + ' ' + t1[1] + ')" fill="' + NAIL + '" stroke="' + INK + '" stroke-width="1.8" opacity=".75"/>';
  shapes.push('M126,614 L270,604 L312,646 C306,706 294,764 280,806 L280,1100 L146,1100 L146,806 C128,790 108,760 108,728 L120,700 Z');
  const g = shapes.map(d => d.charAt(0) === 'M' ? '<path d="' + d + '"/>' : d).join('');
  const col = neutral ? '#C9CEE6' : HAND_COLORS[hand];
  const flip = hand === 'L';
  const sleeve = '<path d="M110,854 Q110,814 150,810 L274,810 Q316,814 316,854 L326,1000 L96,1000 Z" fill="' + col + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
  let s = '<g' + (flip ? ' transform="translate(390,0) scale(-1,1)"' : '') + '>' +
    '<g fill="' + INK + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round">' + g + '</g>' +
    '<g fill="' + SKIN + '" stroke="' + SKIN + '" stroke-width="1" stroke-linejoin="round">' + g + '</g>' + det + sleeve + '</g>';
  for (let n = 1; n <= 5; n++) {
    const [cx, t] = tips[n], px = flip ? 390 - cx : cx, py = t + 54;
    if (pressed === n) s += '<circle cx="' + px + '" cy="' + py + '" r="26" fill="none" stroke="' + GOLD + '" stroke-width="6"/>';
    s += '<circle cx="' + px + '" cy="' + py + '" r="17" fill="' + col + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<text x="' + px + '" y="' + (py + 7) + '" text-anchor="middle" font-size="20" font-weight="800" fill="' + INK + '">' + n + '</text>';
  }
  return s;
}

/* ---- placement on a keyboard and pressing ---- */
interface Placed { hand: Hand; neutral: boolean; id: string; noteToFinger: Record<number, number>; timer: number | undefined }
let placed: Placed | null = null;
let uid = 0;

/** Extra height (in key-box units) the keyboard svg needs below the keys so the hand can hang off the front. */
export const HAND_EXTRA = 110;

/**
 * SVG fragment for the hand, to sit inside a keyboard svg.
 * `leftX` is the x of the white key that carries the first finger note, `kw` the key width, `H` the key height.
 */
export function handLayer(hand: Hand, fingerNotes: number[], leftX: number, kw: number, H: number, neutral = false): string {
  const order = hand === 'R' ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1];
  const noteToFinger: Record<number, number> = {};
  fingerNotes.forEach((n, i) => { noteToFinger[n] = order[i]; });
  const id = 'gh' + (++uid);
  placed = { hand, neutral, id, noteToFinger, timer: undefined };
  const s = kw / 70;
  const tx = leftX - HAND_BOX.x * s, ty = H * 0.5 - HAND_BOX.tipY * s;
  const fadeId = id + 'f';
  return '<defs><linearGradient id="' + fadeId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
    '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="-50" y="0" width="2000" height="' + (H + HAND_EXTRA) + '"><rect x="-50" y="0" width="2000" height="' + (H + HAND_EXTRA) + '" fill="url(#' + fadeId + ')"/></mask></defs>' +
    '<g mask="url(#' + id + 'm)" style="pointer-events:none"><g id="' + id + '" transform="translate(' + tx.toFixed(2) + ',' + ty.toFixed(2) + ') scale(' + s.toFixed(4) + ')">' + handMarkup(hand, null, neutral) + '</g></g>';
}

/** A key was played: dip the finger that belongs to it for `ms`. Safe to call when no hand is shown. */
export function handPress(note: number, ms = 170): void {
  const p = placed;
  if (!p) return;
  const f = p.noteToFinger[note];
  const el = document.getElementById(p.id);
  if (!f || !el) return;
  el.innerHTML = handMarkup(p.hand, f, p.neutral);
  if (p.timer) clearTimeout(p.timer);
  p.timer = window.setTimeout(() => {
    const e2 = document.getElementById(p.id);
    if (e2) e2.innerHTML = handMarkup(p.hand, null, p.neutral);
  }, ms);
}

export function dropHand(): void { placed = null; }
