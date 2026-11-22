import * as C from '../../content/index.js';
import * as E from '../../core/index.js';
import type { Hand } from '../../core/index.js';
import { audio, click, playSpec, tone } from '../audio.js';
import { bindKeys, clearHint, colorOf, kbRange, keyboardHTML, lightKey } from '../draw/keyboard.js';
import { handsHTML } from '../draw/hands.js';
import { guide, bt } from '../draw/guide.js';
import { blocksHTML } from '../draw/vis.js';
import { staffHTML } from '../draw/staff.js';
import { Input } from '../input.js';
import { say, tryAgain } from '../speech.js';
import { isKid, me, run, states } from '../state.js';
import { later } from '../timers.js';
import { show } from '../ui.js';
import { esc } from '../util.js';
import { finishExercise } from './finish.js';
import { curr, frame, handTag, promptHTML, sessn } from './frame.js';
import { renderExercise } from './session.js';

/** Finger number badges on the keys, for the hand set-up and early exercises. */
export function badgesFor(hand: Hand, fingerNotes: number[]): Record<number, { t: number; c: string }> {
  const b: Record<number, { t: number; c: string }> = {};
  const order = hand === 'R' ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1];
  fingerNotes.forEach((n, i) => { b[n] = { t: order[i], c: C.HAND_COLORS[hand] }; });
  return b;
}

/* --- hand set-up (before the first exercise of a hand skill) --- */
export function renderSetup(): void {
  const p = me(), cur = curr(), sess = sessn(), s = cur.ex.setup!, kid = isKid(p), lo = s.fingerNotes[0] - (s.fingerNotes[0] % 12);
  let h = frame(handTag(s.hand) + (kid ? '' : '<h2 style="margin-top:4px">' + esc(s.title) + '</h2>') +
    (kid ? guide(s.kid) : '<p class="prompt" style="font-size:17px;font-weight:600">' + esc(s.text) + '</p>') +
    '<div class="lessonvis">' + handsHTML(s.hand, { keys: true, letter: true }) + '</div>' +
    (kid ? '<p class="center" style="font-size:28px">👀⬇️🤚</p>' : '<p class="mut small center">Look down at your own hand. This is how it should look from above.</p>') +
    '<div id="fb" class="feedback"></div><div class="row"><button class="ghost" data-a="setupskip">' + bt(p, '⏭', 'Skip') + '</button></div>');
  h += '<div class="kbwrap" id="kb">' + keyboardHTML(lo, lo + 12, p, { badges: badgesFor(s.hand, s.fingerNotes) }) + '</div>';
  show(h);
  bindKeys(document.getElementById('kb'));
  Input.handler = note => {
    const fb = document.getElementById('fb') as HTMLElement;
    if (note === s.confirmNote) {
      fb.className = 'feedback ok';
      fb.textContent = kid ? '⭐⭐⭐' : '✓ Perfect. Your hand is in the right place!';
      Input.handler = null;
      if (kid) say('Perfect! Your hand is in the right place! Yay!');
      later(() => { sess.setupShown[cur.skill.id] = true; renderExercise(); }, 900);
    } else {
      fb.className = 'feedback bad';
      fb.textContent = kid ? (s.hand === 'R' ? '👍 1' : '🤙 5') : 'Press the key under your ' + (s.hand === 'R' ? 'thumb (1).' : 'little finger (5).');
      if (kid) say(s.hand === 'R' ? 'Press the key under your THUMB! Thumb is number ONE!' : 'Press the key under your LITTLE finger! Little finger is number FIVE!');
    }
  };
  if (p.voice) say(kid ? s.kid : s.text);
}

/* --- find / sequence / read --- */
function hintWanted(): boolean {
  const p = me(), cur = curr(), st = states(p)[cur.skill.id], ex = cur.ex;
  if (ex.hint === 'onFail') return cur.misses >= 2;
  const fade = (isKid(p) || p.reading === 'none') ? 4 : 2;
  return st.attempts < fade || cur.misses >= 2 || st.failStreak >= 2;
}

export function renderNotes(): void {
  const p = me(), cur = curr(), ex = cur.ex, rg = kbRange(ex, p), st = states(p)[cur.skill.id];
  const badges = (ex.hand && ex.setup && (isKid(p) || st.attempts < 4 || cur.misses >= 2)) ? badgesFor(ex.hand, ex.setup.fingerNotes) : {};
  let h = frame(promptHTML(ex) + '<div id="vis"></div><div id="fb" class="feedback"></div><div id="ctl"></div>');
  h += '<div class="kbwrap" id="kb">' + keyboardHTML(rg[0], rg[1], p, { badges }) + '</div>';
  show(h);
  bindKeys(document.getElementById('kb'));
  cur.matcher = E.createMatcher(ex);
  cur.demoing = false;
  const autoDemo = ex.type === 'seq' && !ex.readMode && (isKid(p) || st.attempts < 2);
  refreshNotes();
  Input.handler = onNotePlayed;
  if (autoDemo && !cur.demoShown) later(() => runDemo(), isKid(p) ? 1800 : 600);
}

function runDemo(): void {
  const cur = curr(), ex = cur.ex, p = me(), kb = document.getElementById('kb'), fb = document.getElementById('fb');
  if (!kb || !fb || cur.done) return;
  const targets = ex.targets!;
  cur.demoShown = true;
  cur.demoing = true;
  clearHint(kb);
  fb.className = 'feedback';
  fb.textContent = '👀 Watch and listen first…';
  const gap = targets.length > 12 ? 320 : 480, a = audio(), t0 = a ? a.currentTime + 0.05 : 0;
  targets.forEach((n, i) => {
    if (a) tone(n, 0.5, t0 + i * gap / 1000);
    later(() => lightKey(kb, n, 'k-target', gap - 60), 50 + i * gap);
  });
  later(() => {
    cur.demoing = false;
    fb.className = 'feedback';
    fb.textContent = '🎹 Now your turn!';
    if (p.voice && isKid(p)) say('Now it is YOUR turn! Your turn! Your turn!');
    refreshNotes();
  }, 100 + targets.length * gap);
}

function refreshNotes(): void {
  const p = me(), cur = curr(), ex = cur.ex, kb = document.getElementById('kb') as HTMLElement, vis = document.getElementById('vis') as HTMLElement;
  const matcher = cur.matcher!;
  const done = Math.round(matcher.result().progress * ex.targets!.length), hint = hintWanted();
  if (ex.showStaff) {
    vis.innerHTML = '<div class="staffwrap" id="staffwrap">' + staffHTML({ notes: ex.targets!, clef: ex.clef, fingers: ex.fingers }, { done, names: p.reading !== 'fluent' && (!ex.readMode || hint) }, p) + '</div>';
    const sw = document.getElementById('staffwrap') as HTMLElement;
    sw.scrollLeft = Math.max(0, 56 + done * 38 - sw.clientWidth / 2);
  } else if (ex.nameOnly) {
    vis.innerHTML = '<div class="circle" style="background:' + (colorOf(ex.targets![0]) || '#4ea1ff') + ';color:#111">' + ex.nameOnly + '</div>';
  } else { vis.innerHTML = ''; }
  if (cur.demoing) return;
  clearHint(kb);
  if (hint && !cur.done) {
    cur.hinted = true;
    const nx = matcher.next();
    if (nx != null) {
      if (ex.pitchClassOnly) {
        const r = kbRange(ex, p);
        for (let m = r[0]; m <= r[1]; m++) if (m % 12 === nx % 12) lightKey(kb, m, 'k-target');
      } else lightKey(kb, nx, 'k-target');
    }
  }
}

function onNotePlayed(note: number): void {
  const cur = curr(), ex = cur.ex;
  if (cur.done || cur.demoing) return;
  const r = cur.matcher!.feed(note), fb = document.getElementById('fb') as HTMLElement, p = me(), kb = document.getElementById('kb') as HTMLElement;
  if (r.status === 'wrong') {
    cur.misses++;
    lightKey(kb, note, 'k-bad', 300);
    fb.className = 'feedback bad';
    fb.textContent = isKid(p) ? '🙂 Try again!' : (ex.readMode ? 'Not quite. Try again.' : 'Not quite: that was ' + E.noteName(note) + '. Try again.');
    if (isKid(p) && !r.gaveUp) say(tryAgain());
    if (r.gaveUp) { cur.done = true; revealAndFinish(); return; }
    refreshNotes();
  } else {
    fb.className = 'feedback ok';
    fb.textContent = r.status === 'done' ? '' : '✓';
    if (r.status === 'done') { cur.done = true; refreshNotes(); finishNotes(); } else refreshNotes();
  }
}

function finishNotes(): void {
  const cur = curr(), res = cur.matcher!.result(), q = res.quality * (cur.hinted ? 0.92 : 1);
  finishExercise(q, res.misses === 0 ? 'Perfect!' : (res.misses <= 2 ? 'Nice work!' : 'You got there!'));
}

function revealAndFinish(): void {
  const cur = curr(), kb = document.getElementById('kb') as HTMLElement, p = me();
  clearHint(kb);
  const nx = cur.matcher!.next();
  if (nx != null) lightKey(kb, nx, 'k-target');
  (document.getElementById('fb') as HTMLElement).textContent = "Let's listen to it together.";
  playSpec({ notes: cur.ex.targets! });
  say(isKid(p) ? "That's a tricky one. Let's listen together." : 'Let us listen to it together.');
  finishExercise(cur.matcher!.result().quality * 0.8, "That's okay. We'll practise it again.");
}

/* --- rhythm / steady beat --- */
export function renderRhythm(): void {
  const p = me(), cur = curr(), ex = cur.ex, kid = isKid(p), bpm = ex.bpm!, pattern = ex.pattern!, beatMs = 60000 / bpm;
  const total = pattern.reduce((a, b) => a + b, 0), offs = E.patternOffsets(pattern);
  const pat = ex.showPattern ? blocksHTML(pattern) : '';
  let h = frame(promptHTML(ex) + '<div id="vis">' + pat + '<div class="beatwrap"><div class="circle" id="circ">♪</div><div class="beats" id="beats">' + offs.map(() => '<i></i>').join('') + '</div></div></div>' +
    '<div id="fb" class="feedback"></div><div id="ctl"><button class="ghost big" data-a="listen" style="margin-bottom:8px">' + (kid ? '👂' : '🔊 Hear it first') + '</button><button class="big' + (kid ? ' bigicon' : '') + '" data-a="rstart">' + (kid ? '▶' : 'Start (' + bpm + ' beats per minute)') + '</button></div>');
  h += '<div class="kbwrap" id="kb">' + keyboardHTML(60, 72, p, {}) + '</div>';
  show(h);
  bindKeys(document.getElementById('kb'));
  cur.r = { beatMs, total, offs, running: false, played: [], expected: [], used: [], tol: beatMs * E.toleranceBeats(p.age) };
  Input.handler = (_note, t) => rhythmNote(t);
}

export function startRhythm(): void {
  const cur = curr(), r = cur.r!, a = audio();
  (document.getElementById('ctl') as HTMLElement).innerHTML = '';
  const now = performance.now(), start = now + 400, first = start + 4 * r.beatMs;
  r.expected = E.expectedOnsets(r.offs, r.beatMs, first);
  r.used = r.expected.map(() => false);
  r.first = first;
  r.running = true;
  r.played = [];
  if (a) { const base = a.currentTime + 0.4; for (let i = 0; i < 4 + r.total; i++) click(i % 4 === 0, base + i * r.beatMs / 1000); }
  const circ = document.getElementById('circ') as HTMLElement, fb = document.getElementById('fb') as HTMLElement;
  fb.className = 'feedback';
  fb.textContent = 'Listen… 1 2 3 4';
  for (let b = 0; b < 4 + r.total; b++) {
    later(() => {
      circ.textContent = b < 4 ? String(b + 1) : '♪';
      circ.classList.add('pulse');
      setTimeout(() => circ.classList.remove('pulse'), 90);
      if (b === 4) fb.textContent = 'Go!';
    }, start + b * r.beatMs - performance.now());
  }
  later(() => endRhythm(), first + r.total * r.beatMs + r.beatMs * 0.7 - performance.now());
}

function rhythmNote(t: number): void {
  const r = run.cur && run.cur.r;
  if (!r || !r.running) return;
  if (t < (r.first ?? 0) - r.tol) return;
  r.played.push(t);
  let best = -1, bd = Infinity;
  for (let k = 0; k < r.expected.length; k++) {
    if (r.used[k]) continue;
    const d = Math.abs(t - r.expected[k]);
    if (d < bd) { bd = d; best = k; }
  }
  const dots = document.querySelectorAll<HTMLElement>('#beats i');
  if (best >= 0 && bd <= r.tol) { r.used[best] = true; if (dots[best]) dots[best].className = 'hit'; }
}

function endRhythm(): void {
  const p = me(), cur = curr(), r = cur.r!;
  if (!r.running) return;
  r.running = false;
  const res = E.scoreTiming(r.expected, r.played, r.tol);
  document.querySelectorAll<HTMLElement>('#beats i').forEach((d, k) => { if (!r.used[k]) d.className = 'miss'; });
  finishExercise(res.accuracy, isKid(p) ? (res.accuracy >= 0.7 ? 'Great beat!' : "Let's try again!") : res.hits + ' of ' + res.total + ' on time · ' + res.label);
}
