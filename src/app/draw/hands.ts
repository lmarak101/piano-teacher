import * as E from '../../core/index.js';
import { FINGER_NAMES, HAND_COLORS } from '../../content/index.js';
import type { Hand } from '../../core/index.js';

export interface HandOpts { names?: boolean; sticker?: boolean; letter?: boolean; neutral?: boolean; keys?: boolean }

/** Top-down view of one hand, as the player sees their own hand over the keys. */
function oneHand(x0: number, hand: Hand, o: HandOpts): string {
  const kw = 48;
  const base = 100;
  const len: Record<number, number> = { 1: 46, 2: 64, 3: 72, 4: 64, 5: 50 };
  const order = hand === 'R' ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1];
  const col = o.neutral ? '#9aa1ad' : HAND_COLORS[hand];
  let s = '';
  order.forEach((f, i) => {
    const cx = x0 + i * kw + kw / 2;
    const tip = base - len[f];
    s += '<rect x="' + (cx - 15) + '" y="' + tip + '" width="30" height="' + (len[f] + 14) + '" rx="15" fill="' + col + '" stroke="#222" stroke-width="1.5"/>';
    s += '<text x="' + cx + '" y="' + (tip + 21) + '" text-anchor="middle" font-size="18" font-weight="800" fill="#111">' + f + '</text>';
    if (o.names) s += '<text x="' + cx + '" y="' + (base + 74) + '" text-anchor="middle" font-size="11" fill="#cfd3da">' + FINGER_NAMES[f] + '</text>';
  });
  s += '<rect x="' + (x0 + 4) + '" y="' + base + '" width="' + (5 * kw - 8) + '" height="54" rx="24" fill="' + col + '" stroke="#222" stroke-width="1.5"/>';
  if (o.sticker || o.letter) {
    s += '<circle cx="' + (x0 + 2.5 * kw) + '" cy="' + (base + 27) + '" r="17" fill="#fff" stroke="#222"/><text x="' + (x0 + 2.5 * kw) + '" y="' + (base + 34) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#111">' + hand + '</text>';
  }
  if (o.keys) {
    const notes = hand === 'R' ? [60, 62, 64, 65, 67] : [48, 50, 52, 53, 55];
    const ky = base + 62;
    notes.forEach((n, i) => {
      s += '<rect x="' + (x0 + i * kw) + '" y="' + ky + '" width="' + kw + '" height="74" fill="#f4f4f4" stroke="#444"/><text x="' + (x0 + i * kw + kw / 2) + '" y="' + (ky + 66) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#555">' + E.pcName(n) + '</text>';
    });
    [1, 2, 4].forEach(b => { s += '<rect x="' + (x0 + b * kw - 12) + '" y="' + ky + '" width="24" height="44" rx="3" fill="#15171b"/>'; });
  }
  return s;
}

/** One hand, or both hands side by side (left on the left). Right = orange, left = blue. */
export function handsHTML(hand: Hand | 'both', o: HandOpts = {}): string {
  const H = o.keys ? 240 : (o.names ? 196 : 170);
  const W = hand === 'both' ? 540 : 240;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + (hand === 'both' ? 330 : 250) + '" xmlns="http://www.w3.org/2000/svg">';
  if (hand === 'both') {
    s += oneHand(0, 'L', o) + oneHand(300, 'R', o);
    s += '<text x="120" y="' + (H - 4) + '" text-anchor="middle" font-size="18" font-weight="800" fill="' + (o.neutral ? '#9aa1ad' : HAND_COLORS.L) + '">LEFT</text>';
    s += '<text x="420" y="' + (H - 4) + '" text-anchor="middle" font-size="18" font-weight="800" fill="' + (o.neutral ? '#9aa1ad' : HAND_COLORS.R) + '">RIGHT</text>';
  } else s += oneHand(0, hand, o);
  return s + '</svg>';
}
