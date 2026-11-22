import * as C from '../../content/index.js';
import * as E from '../../core/index.js';
import type { Profile, Skill, SkillKind } from '../../core/index.js';
import { guide } from "../draw/guide.js";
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

  let h = '<div class="row spread"><h1>' + (kid ? 'Hi ' : 'Hello, ') + esc(p.name) + '! 🎹</h1><button class="ghost" data-a="welcome">Switch</button></div>';
  if (p.input === 'midi') h += '<p><span id="midichip" class="chip-status" data-a="midi"></span></p>';
  if (kid) {
    h += guide(rec === 'theory' ? "Let's LEARN! Learn something new!" : "Let's PLAY! Play the piano!");
    if (p.voice) setTimeout(() => {
      if (document.querySelector('.kindbtn')) say(rec === 'theory' ? 'Hello ' + p.name + "! Let's LEARN! Learn something new!" : 'Hello ' + p.name + "! Let's PLAY! Play the piano!");
    }, 400);
  }

  const kindBtn = (kind: SkillKind, icon: string, name: string): string => {
    const list = C.ofKind(kind);
    const none = !E.available(list, st).length && !list.every(s => st[s.id].mastered);
    return '<button class="kindbtn' + (rec === kind ? ' rec' : '') + '" data-a="start" data-kind="' + kind + '"' + (none ? ' disabled' : '') + '><span class="ico">' + icon + '</span><b>' + name + '</b>' + (kid ? '' : '<span>' + esc(nextTitle(p, kind)) + '</span>') + '</button>';
  };
  h += '<div class="twobtn">' + kindBtn('theory', kid ? '🦉' : '📖', 'Learn') + kindBtn('practical', '🎹', 'Play') + '</div>' +
    (kid ? '<p class="center" style="font-size:30px">' + (rec === 'theory' ? '👆🦉' : '👆🎹') + '</p>'
      : '<p class="mut small center">' + (rec === 'theory' ? 'Suggested next: Learn' : 'Suggested next: Play') + ' · Learn uses the on-screen piano. Play uses your own piano or keyboard.</p>');

  h += '<h2>My stickers</h2><div class="stickers">' + C.SKILLS.map(s =>
    '<div class="sticker' + (st[s.id].mastered ? '' : ' off') + '" title="' + esc(s.title) + '">' + (st[s.id].mastered ? s.sticker : '❔') + '</div>').join('') + '</div>';

  if (allDone) {
    h += '<div class="card premium" style="margin-top:12px"><h3>🎉 You finished Beginner!</h3><p>You can play Hot Cross Buns, Mary Had a Little Lamb and Ode to Joy, and read your first notes.</p>' +
      '<p class="mut small"><b>Preview of what comes next (no payment in this prototype):</b> Early Intermediate onward is Premium: ₹299 per month per learner, or the Family pack ₹599 per month (up to 5 learners). Yearly: ₹2,499 or ₹4,999.</p></div>';
  }
  if (!kid) C.STAGES.forEach(stage => {
    const list = C.SKILLS.filter(s => s.stage === stage);
    const d = list.filter(s => st[s.id].mastered).length;
    h += '<h2>' + stage + ' <span class="mut small">' + d + ' of ' + list.length + '</span></h2>' + list.map(s => skillCard(p, s)).join('');
  });
  h += '<div class="row" style="margin-top:14px"><button class="ghost" data-a="settings">Settings</button><button class="ghost" data-a="parent">Parent area</button></div>';
  show(h);
  updateChip();
  if (p.input === 'midi' && Input.state === 'off') connectMIDI();
}
