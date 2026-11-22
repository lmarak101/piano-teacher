import * as C from '../../content/index.js';
import * as E from '../../core/index.js';
import { blocksHTML, visHTML } from '../draw/vis.js';
import { bindKeys, clearHint, colorOf, keyboardHTML, lightKey } from '../draw/keyboard.js';
import { Input } from '../input.js';
import { say, tryAgain } from '../speech.js';
import { isKid, me, prof } from '../state.js';
import { show } from '../ui.js';
import { esc } from '../util.js';
import { finishExercise } from './finish.js';
import { curr, frame, promptHTML } from './frame.js';

/** Pictures for answers so a child who cannot read can still choose. */
const PICS: Record<string, string> = {
  'right hand': '🟠🤚', 'left hand': '🔵🤚', 'high sounds': '🐦', 'low sounds': '🐻', 'higher': '⬆️🐦', 'lower': '⬇️🐻',
  'curved, like holding a bubble': '🫧✋', 'flat, like pancakes': '🥞', 'stiff and straight, like sticks': '🪵',
  'flat on the floor': '🦶⬇️', 'hanging in the air': '🦶☁️', 'crossed under the chair': '🪑❌',
  'loose and relaxed': '🍜', 'tight and stiff': '🪨', 'pressed down hard': '💪',
  'stop and shake them out': '🙌', 'play even harder': '😖', 'ignore it': '🙈',
  'the fingertip': '👆', 'the whole flat finger': '🖐️', 'the knuckle': '✊'
};
const DIGITS: Record<string, string> = { '1': '1️⃣', '2': '2️⃣', '3': '3️⃣', '4': '4️⃣', '5': '5️⃣' };

export function picOf(text: string): string | null {
  const t = String(text).toLowerCase(), m = /^(\d) beats?$/.exec(t);
  if (PICS[t]) return PICS[t];
  if (m) return DIGITS[m[1]] ? DIGITS[m[1]] + (m[1] === '1' ? ' 🥁' : ' 🥁🥁') : null;
  if (/^\d$/.test(t)) return DIGITS[t] || null;
  return null;
}

export function renderQuiz(): void {
  const p = me(), cur = curr(), ex = cur.ex;
  let inner = promptHTML(ex) + '<div id="vis">' + (ex.vis ? visHTML(ex.vis, p) : '') + '</div>';
  if (ex.nameOnly) inner += '<div class="lessonvis"><div class="circle" style="background:' + (colorOf(C.WHITE[ex.nameOnly]) || '#4ea1ff') + ';color:#111">' + ex.nameOnly + '</div></div>';
  if (ex.play) inner += '<button class="ghost" data-a="listen">🔊 Play the sound</button>';
  if (ex.qtype === 'choice') {
    const kidq = isKid(p);
    inner += '<div class="opts' + (kidq ? ' kidopts' : '') + '" id="opts">' + (ex.options || []).map((o, i) => {
      const pic = kidq && !o.pattern ? picOf(o.text) : null;
      return '<div class="optrow">' + (o.play ? '<button class="play" data-a="playopt" data-i="' + i + '">🔊</button>' : (kidq && !o.pattern ? '<button class="play" data-a="sayopt" data-i="' + i + '">🔊</button>' : '')) +
        '<button class="optbtn' + (o.pattern ? ' blocks' : '') + (pic ? ' pic' : '') + '" data-a="answer" data-i="' + i + '">' +
        (o.pattern ? blocksHTML(o.pattern, { small: true }) : (pic ? '<span class="optpic">' + pic + '</span>' : esc(o.text))) + '</button></div>';
    }).join('') + '</div>';
  }
  inner += '<div id="fb" class="feedback"></div><div id="ctl"></div>';
  let h = frame(inner);
  if (ex.qtype === 'tap') h += '<div class="kbwrap" id="kb">' + keyboardHTML(ex.kb!.lo, ex.kb!.hi, p, { labels: true }) + '</div>';
  show(h);
  document.querySelectorAll<HTMLElement>('#vis .kbwrap').forEach(k => bindKeys(k));
  if (ex.qtype === 'tap') {
    const kb = document.getElementById('kb') as HTMLElement;
    bindKeys(kb);
    Input.handler = note => {
      if (cur.done) return;
      if (E.checkAccept(ex.accept!, note)) { lightKey(kb, note, 'k-ok', 400); cur.done = true; finishQuiz(); }
      else {
        cur.tries++;
        lightKey(kb, note, 'k-bad', 300);
        const fb = document.getElementById('fb') as HTMLElement;
        fb.className = 'feedback bad';
        fb.textContent = isKid(p) ? '🙂 Try again!' : 'Not quite. Try again.';
        if (isKid(p)) say(tryAgain());
        if (cur.tries === 1) lightAnswer(kb);
        if (cur.tries >= 2) { cur.done = true; lightAnswer(kb); finishQuiz(); }
      }
    };
  }
}

function lightAnswer(kb: HTMLElement): void {
  const ex = curr().ex;
  clearHint(kb);
  for (let m = ex.kb!.lo; m <= ex.kb!.hi; m++) {
    if (E.checkAccept(ex.accept!, m)) {
      lightKey(kb, m, 'k-target');
      if (ex.accept!.mode !== 'pc' && ex.accept!.mode !== 'note') break;
    }
  }
}

export function answerOption(i: number): void {
  const cur = run_cur();
  if (!cur || cur.done || cur.ex.type !== 'quiz') return;
  const ex = cur.ex, btns = document.querySelectorAll<HTMLButtonElement>('.optbtn'), fb = document.getElementById('fb') as HTMLElement, p = prof();
  if (i === ex.correct) { btns[i].classList.add('right'); cur.done = true; finishQuiz(); return; }
  cur.tries++;
  btns[i].classList.add('wrong');
  btns[i].disabled = true;
  fb.className = 'feedback bad';
  fb.textContent = isKid(p) ? '🙂 Try again!' : 'Not quite. Try again.';
  if (isKid(p)) say(tryAgain());
  if (cur.tries >= 2 || (ex.options || []).length - cur.tries <= 1) { btns[ex.correct!].classList.add('right'); cur.done = true; finishQuiz(); }
}

function run_cur() { try { return curr(); } catch { return null; } }

function finishQuiz(): void {
  const cur = curr();
  const q = E.quizQuality(Math.min(cur.tries, 2));
  finishExercise(q, cur.tries === 0 ? 'Correct!' : (q > 0 ? 'Got it!' : "That's okay. Let's try again later."));
}
