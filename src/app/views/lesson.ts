import * as E from '../../core/index.js';
import type { Skill } from '../../core/index.js';
import { playSpec } from '../audio.js';
import { bindKeys } from '../draw/keyboard.js';
import { bt, guide } from '../draw/guide.js';
import { visHTML } from '../draw/vis.js';
import { Input } from '../input.js';
import { praise, say } from '../speech.js';
import { isKid, me, run, save } from '../state.js';
import { armNudge, clearTimers, later } from '../timers.js';
import { show } from '../ui.js';
import { esc } from '../util.js';
import { viewHome } from './home.js';

export function showLesson(skill: Skill, done: (() => void) | null): void {
  clearTimers();
  Input.handler = null;
  run.lesson = { skill, i: 0, done, met: [] };
  renderLessonStep();
}

export function renderLessonStep(): void {
  const p = me(), L = run.lesson;
  if (!L) return;
  const steps = L.skill.lesson!, st = steps[L.i], kid = isKid(p), n = steps.length;
  clearTimers();
  Input.handler = null;
  let dots = '';
  for (let i = 0; i < n; i++) dots += '<i class="' + (i < L.i ? 'done' : (i === L.i ? 'cur' : '')) + '"></i>';
  const need = st.tap ? st.tap.length : 0;
  L.met = st.tap ? st.tap.map(() => false) : [];
  const text = kid ? st.kid : st.text;
  const h = '<div class="row spread"><button class="ghost" data-a="lessonexit">✕</button><div class="dots">' + dots + '</div><div class="row" style="gap:6px"><button class="ghost replay" data-a="hearagain">🔁</button>' + (st.play ? '<button class="ghost" data-a="lessonhear">🔊</button>' : '') + '</div></div>' +
    '<div class="card" style="margin-top:10px">' + (kid ? '<div class="topico">' + L.skill.sticker + '</div>' : '<div class="mut small">Lesson: ' + esc(L.skill.title) + ' · step ' + (L.i + 1) + ' of ' + n + '</div><h2 style="margin-top:6px">' + esc(st.title) + '</h2>') +
    (kid ? guide(text) : '<p class="prompt" style="font-size:18px;font-weight:600">' + esc(text) + '</p>') +
    '<div id="vis">' + visHTML(st.vis, p) + '</div><div id="fb" class="feedback"></div></div>' +
    '<div class="row spread"><button class="ghost" data-a="lessonback"' + (L.i === 0 ? ' disabled' : '') + '>' + bt(p, '◀', '◀ Back') + '</button><button id="lessonnext" class="' + (kid ? 'bigicon' : '') + '" data-a="lessonnext"' + (need ? ' disabled' : '') + '>' + bt(p, L.i === n - 1 ? '⭐' : '▶', L.i === n - 1 ? 'Done ✓' : 'Next ▶') + '</button></div>';
  show(h);
  document.querySelectorAll<HTMLElement>('#vis .kbwrap').forEach(k => bindKeys(k));
  const fb = document.getElementById('fb') as HTMLElement;
  if (need) {
    fb.textContent = kid ? '👆🎹' : '👆 Try it on the keyboard.';
    Input.handler = note => {
      st.tap!.forEach((rule, j) => { if (!L.met[j] && E.checkAccept(rule, note)) L.met[j] = true; });
      const left = L.met.filter(x => !x).length;
      if (!left) {
        fb.className = 'feedback ok';
        fb.textContent = kid ? '⭐⭐⭐' : '✓ Great!';
        const nb = document.getElementById('lessonnext') as HTMLButtonElement | null;
        if (nb) nb.disabled = false;
        if (kid) say(praise());
      } else {
        fb.className = 'feedback';
        fb.textContent = left === need ? (kid ? '👆🎹' : '👆 Try it on the keyboard.') : (kid ? '👍 one more!' : '✓ Good! One more to go.');
        if (kid && left !== need) say('Good! One more!');
      }
    };
  }
  if (p.voice) say(text);
  armNudge(text);
  if (st.auto && st.play) { const spec = st.play; later(() => { playSpec(spec); }, kid ? 2500 : 300); }
}

export function endLesson(): void {
  const p = me(), L = run.lesson;
  if (!L) return;
  p.lessons = p.lessons || {};
  p.lessons[L.skill.id] = true;
  save();
  const f = L.done;
  run.lesson = null;
  clearTimers();
  Input.handler = null;
  if (f) f(); else viewHome();
}
