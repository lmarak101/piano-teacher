import * as C from '../../content/index.js';
import type { Exercise } from '../../core/index.js';
import { guide } from '../draw/guide.js';
import { icon } from '../draw/icons.js';
import { isKid, prof, run } from '../state.js';
import { esc } from '../util.js';

/** The current exercise; only call while one is on screen. */
export function curr() {
  if (!run.cur) throw new Error('No exercise on screen');
  return run.cur;
}
export function sessn() {
  if (!run.sess) throw new Error('No session running');
  return run.sess;
}

export function modeLabel(m: string): string { return m === 'review' ? 'Review' : (m === 'support' ? 'Extra help' : 'New practice'); }

/** Common screen shell: top bar with progress dots, then a card around `inner`. */
export function frame(inner: string): string {
  const sess = sessn(), cur = curr();
  let dots = '';
  for (let i = 0; i < sess.total; i++) dots += '<i class="' + (i < sess.n ? 'done' : (i === sess.n ? 'cur' : '')) + '"></i>';
  const kid = isKid(prof());
  return '<header class="topbar"><button class="ibtn" aria-label="Stop" data-a="quit">' + icon('close') + '</button><div class="dots" role="img" aria-label="Question ' + (sess.n + 1) + ' of ' + sess.total + '">' + dots + '</div><div class="row" style="gap:6px;flex-wrap:nowrap">' +
    (cur.skill.lesson ? '<button class="ibtn" aria-label="Show the lesson" data-a="relesson">' + icon('book') + '</button>' : '') + '<button class="ibtn replay" aria-label="Hear again" data-a="hearagain">' + icon('replay') + '</button><button class="ibtn" aria-label="Listen" data-a="listen">' + icon('sound') + '</button></div></header>' +
    '<div class="card" style="margin-top:10px">' + (kid ? '<div class="topico">' + cur.skill.sticker + '</div>'
      : '<div class="eyebrow">' + (cur.skill.kind === 'theory' ? 'Learn' : 'Play') + ' · ' + esc(cur.skill.title) + ' · ' + modeLabel(cur.mode) + (sess.testOut ? ' · Test out' : '') + '</div>') + inner + '</div>';
}

export function handTag(hand: 'R' | 'L'): string {
  return '<div class="handtag" style="background:' + C.HAND_COLORS[hand] + '">' + (hand === 'R' ? 'RIGHT HAND' : 'LEFT HAND') + '</div>';
}

export function promptHTML(ex: Exercise): string {
  const tag = ex.hand ? handTag(ex.hand) : '';
  return tag + (isKid(prof()) ? guide(ex.kid) : '<div class="prompt">' + esc(ex.prompt) + '</div>');
}
