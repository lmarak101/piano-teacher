import * as C from '../../content/index.js';
import * as E from '../../core/index.js';
import type { Profile, Skill, SkillKind } from '../../core/index.js';
import { bear, guide } from "../draw/guide.js";
import { icon } from "../draw/icons.js";
import { Input, connectMIDI, updateChip } from '../input.js';
import { say } from '../speech.js';
import { ctxOf, isKid, prof, skillTitle, states } from '../state.js';
import { clearTimers } from '../timers.js';
import { closeModal, show } from '../ui.js';
import { esc } from '../util.js';
import { viewWelcome } from './welcome.js';


/** Alternate Learn and Play; fall back to whichever has something new. */
export function recommend(p: Profile): SkillKind {
  const st = states(p);
  const aT = E.available(C.ofKind('theory'), st).length;
  const aP = E.available(C.ofKind('practical'), st).length;
  if (!aT && aP) return 'practical';
  if (!aP && aT) return 'theory';
  if (!aT && !aP) return 'practical';
  return p.lastKind === 'theory' ? 'practical' : 'theory';
}

function nextTitle(p: Profile, kind: SkillKind): string {
  const st = states(p);
  const list = C.ofKind(kind);
  const c = ctxOf(p, kind);
  if (!E.available(list, st).length) return list.every(s => st[s.id].mastered) ? 'All done: review' : 'Finish the other side first';
  const pk = E.pickNext(list, st, { counter: p.counter || 0, lastSkillId: c.last, sameCount: c.same });
  return pk ? skillTitle(pk.skillId) : '';
}

function skillCard(p: Profile, s: Skill): string {
  const all = states(p);
  const st = all[s.id];
  const avail = E.available(C.SKILLS, all).some(a => a.id === s.id);
  const locked = !st.mastered && !avail;
  const status = st.mastered ? '<span class="pill ok">Mastered ✓</span>'
    : (locked ? '<span class="pill lock">Locked</span>' : '<span class="pill learn">' + (st.attempts ? 'Learning' : 'New') + '</span>');
  const need = locked ? '<div class="mut small">First: ' + s.prereqs.filter(q => !all[q].mastered).map(skillTitle).join(', ') + '</div>' : '';
  return '<div class="skill' + (locked ? ' locked' : '') + '" data-a="skill" data-id="' + s.id + '"><div style="flex:1"><div class="row spread"><b>' + (s.kind === 'theory' ? '📖 ' : '🎹 ') + s.title + '</b>' + status + '</div>' + need +
    '<div class="bar' + (st.mastered ? ' ok' : '') + '" style="margin-top:6px"><i style="width:' + Math.round((st.mastered ? Math.max(st.score, 0.8) : st.score) * 100) + '%"></i></div></div></div>';
}

export function viewHome(): void {
  clearTimers();
  Input.handler = null;
  closeModal();
  const p = prof();
  if (!p) { viewWelcome(); return; }
  const st = states(p);
  const kid = isKid(p);
  const rec = recommend(p);
  const allDone = C.SKILLS.every(s => st[s.id].mastered);

  const hour = new Date().getHours(), hello = hour < 12 ? 'Good morning' : (hour < 18 ? 'Good afternoon' : 'Good evening');
  const done = C.SKILLS.filter(s => st[s.id].mastered).length;
  let h = '<header class="homehead"><span class="avatar">' + esc((p.name || '?').charAt(0).toUpperCase()) + '</span><div style="flex:1"><div class="mut small">' + hello + '</div><div class="hi">Hi, ' + esc(p.name) + '</div></div>' +
    '<button class="ibtn" aria-label="Settings" data-a="settings">' + icon('gear') + '</button></header>';
  if (p.input === 'midi') h += '<p><span id="midichip" class="chip-status" data-a="midi"></span></p>';
  if (kid) {
    h += guide(rec === 'theory' ? "Let's LEARN! Learn something new!" : "Let's PLAY! Play the piano!");
    if (p.voice) setTimeout(() => {
      if (document.querySelector('.kindbtn')) say(rec === 'theory' ? 'Hello ' + p.name + "! Let's LEARN! Learn something new!" : 'Hello ' + p.name + "! Let's PLAY! Play the piano!");
    }, 400);
  } else if (!allDone) {
    h += '<section class="nextup"><div class="nu-text"><div class="eyebrow light">Next up</div><div class="nu-title">' + esc(nextTitle(p, rec)) + '</div></div><span class="nu-bear">' + bear(64) + '</span>' +
      '<div class="bar nu-bar"><i style="width:' + Math.round(done / C.SKILLS.length * 100) + '%"></i></div>' +
      '<button class="cont" data-a="start" data-kind="' + rec + '">Continue ' + icon('arrow', 20) + '</button></section>';
  }

  const kindBtn = (kind: SkillKind, ic: string, name: string, sub: string, tint: string): string => {
    const list = C.ofKind(kind);
    const none = !E.available(list, st).length && !list.every(s => st[s.id].mastered);
    return '<button class="kindbtn' + (rec === kind ? ' rec' : '') + '" data-a="start" data-kind="' + kind + '"' + (none ? ' disabled' : '') + '><span class="ico" style="background:' + tint + '">' + ic + '</span><b>' + name + '</b>' + (kid ? '' : '<span>' + sub + '</span>') + '</button>';
  };
  h += '<div class="twobtn">' + kindBtn('theory', kid ? '🦉' : icon('book', 26, '#fff'), 'Learn', 'New ideas on the on-screen piano', '#4EA1FF') + kindBtn('practical', kid ? '🎹' : icon('keys', 26, '#fff'), 'Play', 'Practise on your own keyboard', '#FF9F43') + '</div>' +
    (kid ? '<p class="center" style="font-size:30px">' + (rec === 'theory' ? '👆🦉' : '👆🎹') + '</p>' : '');

  const won = C.SKILLS.filter(s => st[s.id].mastered);
  h += '<h2 id="stickers">My stickers</h2><div class="stickers">' + won.map(s => '<div class="sticker" title="' + esc(s.title) + '">' + s.sticker + '</div>').join('') +
    Array.from({ length: Math.max(0, 6 - won.length) }, () => '<div class="sticker off"></div>').join('') + '</div>';

  if (allDone) {
    h += '<div class="card premium" style="margin-top:12px"><h3>🎉 You finished Beginner!</h3><p>You can play Hot Cross Buns, Mary Had a Little Lamb and Ode to Joy, and read your first notes.</p>' +
      '<p class="mut small"><b>Preview of what comes next (no payment in this prototype):</b> Early Intermediate onward is Premium: ₹299 per month per learner, or the Family pack ₹599 per month (up to 5 learners). Yearly: ₹2,499 or ₹4,999.</p></div>';
  }
  if (!kid) C.STAGES.forEach(stage => {
    const list = C.SKILLS.filter(s => s.stage === stage);
    const d = list.filter(s => st[s.id].mastered).length;
    h += '<h2>' + stage + ' <span class="mut small">' + d + ' of ' + list.length + '</span></h2>' + list.map(s => skillCard(p, s)).join('');
  });
  h += '<div class="row" style="margin:14px 0 90px"><button class="ghost" data-a="welcome">Switch learner</button><button class="ghost" data-a="parent">Parent area</button></div>';
  h += '<nav class="tabbar"><button class="tab on" data-a="start" data-kind="theory">' + icon('book', 24) + 'Learn</button><button class="tab" data-a="start" data-kind="practical">' + icon('keys', 24) + 'Play</button><button class="tab" data-a="scrollto" data-id="stickers">' + icon('star', 24) + 'Stickers</button><button class="tab" data-a="settings">' + icon('user', 24) + 'Me</button></nav>';
  show(h);
  updateChip();
  if (p.input === 'midi' && Input.state === 'off') connectMIDI();
}
