import * as E from '../../core/index.js';
import { bt } from '../draw/guide.js';
import { Input } from '../input.js';
import { praise, say } from '../speech.js';
import { cfgFor, isKid, me, save, states } from '../state.js';
import { clearTimers } from '../timers.js';
import { esc } from '../util.js';
import { curr, sessn } from './frame.js';

/** Score one exercise, save progress and show stars + Next/Retry. */
export function finishExercise(q: number, msg: string): void {
  const p = me(), st = states(p), cur = curr(), sess = sessn(), sk = cur.skill;
  const fb = document.getElementById('fb') as HTMLElement, kid = isKid(p);
  let newSticker = false;
  clearTimers();
  Input.handler = null;
  if (cur.r) cur.r.running = false;
  q = Math.max(0, Math.min(1, q));
  const isRetry = !!cur.retry, lastOne = (isRetry ? sess.n : sess.n + 1) >= sess.total;
  if (!isRetry) sess.results.push({ skillId: sk.id, q });
  if (!sess.testOut && !isRetry) {
    const before = st[sk.id].mastered;
    st[sk.id] = E.updateSkill(st[sk.id], q, p.counter || 0, cfgFor(p));
    p.counter = (p.counter || 0) + 1;
    if (!before && st[sk.id].mastered) { sess.newly.push(sk.sticker + ' ' + sk.title); newSticker = true; }
  }
  save();
  const s3 = E.stars(q), starStr = '★★★'.slice(0, s3) + '☆☆☆'.slice(0, 3 - s3);
  fb.className = 'feedback ' + (q >= 0.6 ? 'ok' : 'bad');
  fb.innerHTML = (kid ? '' : esc(msg || '')) + '<div class="stars' + (kid ? ' party' : '') + '" style="color:#ffd93d">' + starStr + '</div>' +
    (newSticker ? '<div class="newsticker">' + (kid ? '' : '🎉 New sticker: ') + sk.sticker + (kid ? '' : ' ' + esc(sk.title) + '!') + '</div>' : '');
  (document.getElementById('ctl') as HTMLElement).innerHTML =
    '<button class="big' + (kid ? ' bigicon' : '') + '" data-a="next">' + bt(p, lastOne ? '⭐' : '▶', lastOne ? 'Finish' : 'Next ▶') + '</button>' +
    (q < 0.9 ? '<button class="ghost big" style="margin-top:8px" data-a="retry">' + bt(p, '🔄', '🔄 Try this one again') + '</button>' : '');
  if (p.voice && kid) say((newSticker ? 'You got a new sticker! ' : '') + (q >= 0.6 ? praise() : 'Good try! You are learning! Let us keep going!'));
  if (!isRetry) {
    sess.n++;
    const dots = document.querySelectorAll('.dots i');
    if (dots[sess.n - 1]) dots[sess.n - 1].className = 'done';
    if (dots[sess.n]) dots[sess.n].className = 'cur';
  }
}
