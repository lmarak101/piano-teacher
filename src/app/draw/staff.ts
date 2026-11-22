import * as E from '../../core/index.js';
import type { Profile } from '../../core/index.js';
import { colorOf } from './keyboard.js';

export interface StaffInput { notes: number[]; clef?: 'treble' | 'bass'; fingers?: number[] }

/**
 * A scrolling staff with one note head per note.
 * `done` = how many notes are already played (green); the next one is blue.
 */
export function staffHTML(ex: StaffInput, ctx: { done: number; names: boolean }, p: Profile): string {
  const t = ex.notes;
  const sp = 38;
  const w = Math.max(260, 70 + t.length * sp);
  const bottom = 84;
  const hs = 6;
  const clef = ex.clef || 'treble';
  const bdn = clef === 'bass' ? 18 : 30;
  const y = (dn: number): number => bottom - (dn - bdn) * hs;
  let s = '<svg width="' + w + '" height="130" xmlns="http://www.w3.org/2000/svg">';
  for (let i = 0; i < 5; i++) s += '<line x1="4" x2="' + (w - 4) + '" y1="' + (bottom - i * 12) + '" y2="' + (bottom - i * 12) + '" stroke="#333" stroke-width="1.2"/>';
  s += '<text x="8" y="22" font-size="11" fill="#777">' + (clef === 'bass' ? 'bass clef (low notes)' : 'treble clef (high notes)') + '</text>';
  t.forEach((m, k) => {
    const x = 56 + k * sp;
    const dn = E.diatonic(m);
    const yy = y(dn);
    // ledger lines below and above the staff
    for (let ld = bdn - 2; ld >= dn; ld -= 2) s += '<line x1="' + (x - 12) + '" x2="' + (x + 12) + '" y1="' + y(ld) + '" y2="' + y(ld) + '" stroke="#333" stroke-width="1.2"/>';
    for (let ld = bdn + 10; ld <= dn; ld += 2) s += '<line x1="' + (x - 12) + '" x2="' + (x + 12) + '" y1="' + y(ld) + '" y2="' + y(ld) + '" stroke="#333" stroke-width="1.2"/>';
    const col = colorOf(m);
    const fill = k < ctx.done ? '#2fb77d' : (k === ctx.done ? '#2f8bf5' : (col && p.reading !== 'fluent' ? col : '#222'));
    s += '<ellipse cx="' + x + '" cy="' + yy + '" rx="8" ry="6" fill="' + fill + '" stroke="#222" stroke-width="1"/>';
    if (ex.fingers && ex.fingers[k]) s += '<text x="' + x + '" y="122" text-anchor="middle" font-size="14" font-weight="700" fill="#444">' + ex.fingers[k] + '</text>';
    if (ctx.names) s += '<text x="' + x + '" y="108" text-anchor="middle" font-size="12" fill="#666">' + E.pcName(m) + '</text>';
  });
  return s + '</svg>';
}
