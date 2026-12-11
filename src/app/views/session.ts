import * as C from '../../content/index.js';
import * as E from '../../core/index.js';
import { audio, playSpec } from '../audio.js';
import { bear, bt } from '../draw/guide.js';
import { Input } from '../input.js';
import { cue, focusWords, say } from '../speech.js';
import { cfgFor, ctxOf, isKid, me, run, save, skillTitle, states } from '../state.js';
import type { Current } from '../state.js';
import { armNudge, clearTimers } from '../timers.js';
import { show } from '../ui.js';
import { esc } from '../util.js';
import { curr, sessn } from './frame.js';
import { showLesson } from './lesson.js';
import { renderNotes, renderRhythm, renderSetup } from './play.js';
import { renderQuiz } from './quiz.js';
import type { SkillKind } from '../../core/index.js';

export interface SessionOpts { kind?: SkillKind; skillOnly?: string; testOut?: boolean }

export function startSession(opts: SessionOpts = {}): void {
  const p = me();
  const kind = opts.kind || C.skillById(opts.skillOnly as string).kind;
  run.sess = {
    kind, total: opts.testOut ? 3 : E.sessionLength(p.age, kind), n: 0, results: [], started: Date.now(),
    skillOnly: opts.skillOnly || null, testOut: !!opts.testOut, newly: [], notes: [], setupShown: {}, spoken: {}
  };
  audio();
  nextExercise();
}

export function nextExercise(): void {
  clearTimers();
  Input.handler = null;
  const p = me(), st = states(p), sess = sessn();
  if (sess.n >= sess.total) { endSession(); return; }
  let skill, mode: Current['mode'] = 'learn';
  if (sess.skillOnly) skill = C.skillById(sess.skillOnly);
  else {
    const list = C.ofKind(sess.kind), c = ctxOf(p, sess.kind);
    const pk = E.pickNext(list, st, { counter: p.counter || 0, lastSkillId: c.last, sameCount: c.same });
    if (!pk) { endSession(); return; }
    skill = C.skillById(pk.skillId);
    mode = pk.mode;
    if (pk.reason === 'step-back' && pk.from) { st[pk.from].failStreak = 2; sess.notes.push('Going back to "' + skill.title + '" to build a stronger base.'); }
    c.same = pk.skillId === c.last ? c.same + 1 : 1;
    c.last = pk.skillId;
  }
  const sk = skill, md = mode;
  const build = () => {
    let level = E.levelFor(st[sk.id], sk.maxLevel);
    if (md === 'support') level = Math.max(0, level - 1);
    let ex0 = C.makeExercise(sk, level);
    if (isKid(p)) for (let tries = 0; tries < 12 && ex0.abstract; tries++) ex0 = C.makeExercise(sk, level);
    run.cur = { skill: sk, ex: ex0, mode: md, misses: 0, tries: 0, hinted: false, done: false, demoing: false };
    renderExercise();
  };
  p.lessons = p.lessons || {};
  if (sk.lesson && !p.lessons[sk.id] && !sess.testOut) showLesson(sk, build); else build();
}

function needSetup(): boolean {
  const p = me(), cur = curr(), sess = sessn(), ex = cur.ex, st = states(p)[cur.skill.id];
  return !!ex.setup && !sess.setupShown[cur.skill.id] && (isKid(p) || st.attempts < 4);
}

export function renderExercise(): void {
  const p = me(), cur = curr(), sess = sessn(), ex = cur.ex, kid = isKid(p);
  if (ex.type === 'quiz') {
    renderQuiz();
    if (p.voice) say(kid ? ex.kid : ex.prompt);
    armNudge(kid ? ex.kid : null);
    return;
  }
  if (needSetup()) { renderSetup(); return; }
  if (ex.type === 'rhythm') renderRhythm(); else renderNotes();
  if (p.voice) {
    // The full instruction is spoken once per skill per session; after that a short cue and the key words.
    if (kid && sess.spoken[cur.skill.id]) say(cue() + ' ' + focusWords(ex.kid).map(w => '*' + w + '*').join(' '));
    else say(kid ? ex.kid : ex.prompt);
  }
  sess.spoken[cur.skill.id] = true;
  armNudge(kid ? ex.kid : null);
}

export function playDemo(): void {
  const cur = run.cur;
  if (!cur) return;
  const ex = cur.ex;
  if (ex.type === 'rhythm') { playSpec({ pattern: ex.pattern!, bpm: ex.bpm!, clicks: true }); return; }
  if (ex.type === 'quiz') { if (ex.play) playSpec(ex.play); return; }
  playSpec({ notes: ex.targets! });
}

function totalStars(): number { return sessn().results.reduce((a, r) => a + E.stars(r.q), 0); }

export function endSession(): void {
  const p = me(), st = states(p), kid = isKid(p), sess = sessn(), secs = Math.round((Date.now() - sess.started) / 1000);
  p.seconds = (p.seconds || 0) + secs;
  p.sessions = (p.sessions || 0) + 1;
  if (!sess.testOut) p.lastKind = sess.kind;
  const avg = sess.results.length ? sess.results.reduce((a, r) => a + r.q, 0) / sess.results.length : 0;
  let h: string;
  if (sess.testOut) {
    const sk = C.skillById(sess.skillOnly as string), passed = avg >= 0.8 && sess.results.length >= 3;
    if (passed) {
      const s = st[sk.id], c = cfgFor(p);
      s.mastered = true;
      s.score = Math.max(s.score, 0.85);
      s.attempts = Math.max(s.attempts, c.minAttempts);
      s.wins = Math.max(s.wins, 4);
      s.lastSeen = p.counter || 0;
      s.failStreak = 0;
      s.masteredAt = p.counter || 0;
      p.lessons = p.lessons || {};
      if (sk.lesson) p.lessons[sk.id] = true;
    }
    h = '<div class="card center"><h1>' + (passed ? '🎉 You already know this!' : 'Not quite yet') + '</h1><p>' +
      (passed ? '"' + esc(sk.title) + '" is marked as mastered.' : 'No problem. Keep practising "' + esc(sk.title) + '" and you will get there.') + '</p></div>';
  } else {
    const stars = totalStars(), seen: Record<string, number> = {};
    sess.results.forEach(r => { seen[r.skillId] = 1; });
    h = kid
      ? '<div class="center" style="margin-top:16px">' + bear(120) + '</div><div class="card center"><div class="party">🎉</div><div class="stars party" style="font-size:40px">' + stars + ' ★</div><div class="stickers" style="justify-content:center">' +
        sess.newly.map(n => '<div class="sticker">' + n.split(' ')[0] + '</div>').join('') + '</div><p style="font-size:30px">👋 😊</p></div>'
      : '<div class="center" style="margin-top:16px">' + bear(110) + '</div><div class="card center"><h1>Great playing, ' + esc(p.name) + '!</h1><p class="mut" style="margin:0">' + (sess.kind === 'theory' ? 'You finished a Learn session' : 'You finished a Play session') + '</p><div class="stars" style="margin:10px 0">' + '★'.repeat(Math.min(3, Math.max(1, Math.round(avg * 3)))) + '</div><div class="mut">' + stars + ' stars earned</div>' +
        '<p class="mut">' + sess.results.length + ' questions · about ' + Math.max(1, Math.round(secs / 60)) + ' min</p>' +
        (sess.newly.length ? '<p>🎉 New stickers: <b>' + sess.newly.map(esc).join(', ') + '</b></p>' : '') +
        '<p class="mut small">Practised: ' + Object.keys(seen).map(skillTitle).map(esc).join(' · ') + '</p>' +
        sess.notes.map(n => '<p class="mut small">' + esc(n) + '</p>').join('') +
        '<p class="mut small">' + (sess.kind === 'theory' ? 'Next, try a Play session to use what you learned on your piano.' : 'Next, try a Learn session for something new.') + '</p></div>';
  }
  save();
  show(h + '<button class="big' + (kid ? ' bigicon' : '') + '" data-a="home">' + bt(p, '🏠', 'Back to home') + '</button>');
  if (p.voice && kid) say('Hooray! You are all done for today! Great job! See you tomorrow! Bye bye!');
  run.sess = null;
  run.cur = null;
}

