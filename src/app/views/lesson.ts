import * as E from '../../core/index.js';
import type { Skill } from '../../core/index.js';
import { playSpec } from '../audio.js';
import { bindKeys } from '../draw/keyboard.js';
import { bear, guide } from '../draw/guide.js';
import { icon } from '../draw/icons.js';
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
  const h = '<header class="topbar"><button class="ibtn" aria-label="Close lesson" data-a="lessonexit">' + icon('close') + '</button><div class="dots" role="img" aria-label="Step ' + (L.i + 1) + ' of ' + n + '">' + dots + '</div><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="ibtn replay" aria-label="Hear again" data-a="hearagain">' + icon('replay') + '</button>' + (st.play ? '<button class="ibtn" aria-label="Play the sound" data-a="lessonhear">' + icon('sound') + '</button>' : '') + '</div></header>' +
    (kid ? '<div class="card" style="margin-top:10px"><div class="topico">' + L.skill.sticker + '</div>' + guide(text) : '<div class="eyebrow" style="margin-top:14px">Lesson · ' + esc(L.skill.title) + '</div><h1 class="big-title">' + esc(st.title) + '</h1><div class="card" style="margin-top:10px"><div class="guide"><span class="mascot">' + bear(48) + '</span><div class="bubble"><p class="prompt">' + esc(text) + '</p></div></div>') +
    '<div id="vis">' + visHTML(st.vis, p) + '</div><div id="fb" class="feedback"></div></div>' +
    '<div class="navrow"><button class="ibtn big-ibtn" aria-label="Back" data-a="lessonback"' + (L.i === 0 ? ' disabled' : '') + '>' + icon('back', 24) + '</button><button id="lessonnext" class="' + (kid ? 'bigicon' : '') + '" data-a="lessonnext"' + (need ? ' disabled' : '') + '>' + (kid ? '<span class="icobtn">' + (L.i === n - 1 ? '⭐' : '▶') + '</span>' : (L.i === n - 1 ? 'Done' : 'Next') + ' ' + icon(L.i === n - 1 ? 'check' : 'arrow')) + '</button></div>';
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
