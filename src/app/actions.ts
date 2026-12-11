import * as C from '../content/index.js';
import type { Age, Profile, Reading } from '../core/index.js';
import { connectMIDI } from './input.js';
import { playSpec } from './audio.js';
import { say } from './speech.js';
import { run, save, store, me, prof } from './state.js';
import { clearTimers } from './timers.js';
import { Input } from './input.js';
import { closeModal } from './ui.js';
import { esc } from './util.js';
import { viewHome } from './views/home.js';
import { settingsModal, skillModal } from './views/modals.js';
import { checkGate, parentGate, viewParent } from './views/parent.js';
import { endLesson, renderLessonStep, showLesson } from './views/lesson.js';
import { nextExercise, playDemo, renderExercise, startSession } from './views/session.js';
import { startRhythm } from './views/play.js';
import { answerOption } from './views/quiz.js';
import { ob, resetOnboarding, setOnboarding, viewOnboarding, viewWelcome } from './views/welcome.js';
import { isKid, states } from './state.js';
import type { Current } from './state.js';

type Data = DOMStringMap;

function createProfile(): void {
  const nm = document.getElementById('obname') as HTMLInputElement | null;
  if (nm) ob.name = nm.value;
  const name = (ob.name || '').trim() || 'Learner';
  const p: Profile = {
    id: 'p' + Date.now(), name, age: ob.age as Age, reading: ob.reading as Reading, input: ob.input, keys: ob.keys,
    voice: ob.age === '4-7' || ob.reading === 'none', states: {}, lessons: {}, counter: 0, sessions: 0, seconds: 0, created: Date.now()
  };
  store.profiles.push(p);
  store.current = p.id;
  save();
  viewHome();
}

function leaveSession(): void {
  clearTimers();
  Input.handler = null;
  run.sess = null;
  run.cur = null;
  viewHome();
}

export const actions: Record<string, (d: Data) => void> = {
  pickprofile: d => { store.current = d.id ?? null; save(); viewHome(); },
  addprofile: () => { resetOnboarding(); viewOnboarding(); },
  welcome: () => viewWelcome(),
  home: () => viewHome(),
  ob: d => setOnboarding(d.k ?? '', d.v ?? ''),
  createprofile: createProfile,
  midi: () => connectMIDI(),
  start: d => startSession({ kind: d.kind as 'theory' | 'practical' }),
  skill: d => skillModal(d.id ?? ''),
  closemodal: () => closeModal(),
  practiceskill: d => { closeModal(); startSession({ skillOnly: d.id }); },
  testout: d => { closeModal(); startSession({ skillOnly: d.id, testOut: true }); },
  openlesson: d => { closeModal(); showLesson(C.skillById(d.id ?? ''), null); },
  relesson: () => {
    const c = run.cur;
    if (!c) return;
    showLesson(c.skill, () => { run.cur = c; renderExercise(); });
  },
  lessonnext: () => {
    const L = run.lesson;
    if (!L) return;
    if (L.i < L.skill.lesson!.length - 1) { L.i++; renderLessonStep(); } else endLesson();
  },
  lessonback: () => { const L = run.lesson; if (L && L.i > 0) { L.i--; renderLessonStep(); } },
  lessonexit: () => {
    const L = run.lesson;
    const f = L ? L.done : null;
    run.lesson = null;
    clearTimers();
    Input.handler = null;
    if (f && run.sess) f();
    else if (run.sess) leaveSession();
    else viewHome();
  },
  lessonhear: () => {
    const L = run.lesson;
    if (!L) return;
    const st = L.skill.lesson![L.i];
    if (st.play) playSpec(st.play); else say(isKid(prof()) ? st.kid : st.text);
  },
  answer: d => answerOption(Number(d.i)),
  next: () => nextExercise(),
  quit: () => leaveSession(),
  listen: () => playDemo(),
  sayopt: d => { const o = run.cur?.ex.options?.[Number(d.i)]; if (o) say(o.text); },
  hearagain: () => {
    const p = me();
    if (run.lesson) { const st = run.lesson.skill.lesson![run.lesson.i]; say(isKid(p) ? st.kid : st.text, true); }
    else if (run.cur) say(isKid(p) ? run.cur.ex.kid : run.cur.ex.prompt, true);
  },
  retry: () => {
    const c = run.cur;
    if (!c) return;
    clearTimers();
    const n: Current = { skill: c.skill, ex: c.ex, mode: c.mode, misses: 0, tries: 0, hinted: false, done: false, demoing: false, retry: true };
    run.cur = n;
    renderExercise();
  },
  playopt: d => { const o = run.cur?.ex.options?.[Number(d.i)]; if (o && o.play) playSpec(o.play); },
  rstart: () => startRhythm(),
  setupskip: () => { if (run.sess && run.cur) { run.sess.setupShown[run.cur.skill.id] = true; renderExercise(); } },
  settings: () => settingsModal(),
  scrollto: d => { document.getElementById(d.id as string)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  setvoice: d => { me().voice = d.v === '1'; save(); settingsModal(); },
  setreading: d => { const pp = me(); pp.reading = d.v as Reading; if (d.v === 'none') pp.voice = true; save(); settingsModal(); },
  setinput: d => { me().input = d.v as 'midi' | 'screen'; save(); viewHome(); },
  parent: () => parentGate(),
  gateok: () => {
    const v = Number((document.getElementById('gate') as HTMLInputElement).value);
    if (checkGate(v)) viewParent(); else { alert('Not quite. Ask a grown-up.'); parentGate(); }
  },
  resetprofile: d => {
    if (!confirm('Reset all progress for this learner?')) return;
    store.profiles.forEach(p => { if (p.id === d.id) { p.states = {}; p.lessons = {}; p.ctx = {}; p.counter = 0; p.lastKind = null; p.sessions = 0; p.seconds = 0; } });
    save();
    viewParent();
  },
  delprofile: d => {
    if (!confirm('Remove this learner and their progress?')) return;
    store.profiles = store.profiles.filter(p => p.id !== d.id);
    save();
    viewParent();
  },
  export: () => { (document.getElementById('exp') as HTMLElement).innerHTML = '<textarea readonly>' + esc(JSON.stringify(store, null, 1)) + '</textarea>'; }
};

/** One click listener for every button that carries data-a. */
export function bindActions(): void {
  document.addEventListener('click', e => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-a]');
    if (!t) return;
    const f = actions[t.getAttribute('data-a') || ''];
    if (f) f(t.dataset);
  });
  window.addEventListener('error', ev => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#4a2326;color:#fff;padding:8px;font:12px monospace;z-index:99';
    d.textContent = 'Error: ' + ev.message + ' (' + (ev.filename || '').split('/').pop() + ':' + ev.lineno + ')';
    document.body.appendChild(d);
  });
}
