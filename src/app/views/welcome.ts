import * as C from '../../content/index.js';
import * as E from '../../core/index.js';
import type { Age, Reading } from '../../core/index.js';
import { bear } from '../draw/guide.js';
import { Input } from '../input.js';
import { states, store } from '../state.js';
import { clearTimers } from '../timers.js';
import { chips, closeModal, show } from '../ui.js';
import { esc } from '../util.js';

/** The set-up form being filled in. */
export const ob: { name: string; age: Age; reading: Reading; input: 'midi' | 'screen'; keys: string } =
  { name: '', age: '8-12', reading: 'some', input: 'midi', keys: '88' };

export function resetOnboarding(): void {
  Object.assign(ob, { name: '', age: '8-12', reading: 'some', input: 'midi', keys: '88' });
}

/** "Who is learning?" (or straight to set-up on first run). */
export function viewWelcome(): void {
  store.current = null;
  clearTimers();
  Input.handler = null;
  closeModal();
  if (!store.profiles.length) { viewOnboarding(); return; }
  const cards = store.profiles.map(p => {
    const st = states(p);
    const done = C.SKILLS.filter(s => st[s.id].mastered).length;
    return '<div class="card row spread" data-a="pickprofile" data-id="' + p.id + '" style="cursor:pointer"><div><h3>' + esc(p.name) + '</h3><div class="mut small">Age ' + p.age + ' · ' + done + ' of ' + C.SKILLS.length + ' skills mastered</div></div><button>Open</button></div>';
  }).join('');
  show('<div class="center" style="margin:10px 0 4px">' + bear(84) + '</div><h1 class="center">Piano Teacher</h1><p class="mut center">Who is learning?</p>' + cards +
    (store.profiles.length < 5 ? '<button class="ghost big" data-a="addprofile">+ Add a learner</button>' : '<p class="mut small">Family pack limit: 5 learners.</p>') +
    '<p class="center" style="margin-top:20px"><span class="chip-status" data-a="parent">Parent area</span></p>' +
    '<p class="mut small center">Prototype. Lessons are waiting for a piano teacher to review them.</p>');
}

export function viewOnboarding(): void {
  show('<div class="row" style="flex-wrap:nowrap;margin:6px 0 8px">' + bear(64) + '<h1 style="margin:0">Welcome! Let\'s set up a learner</h1></div><div class="card">' +
    '<label class="lbl">Name</label><input type="text" id="obname" maxlength="20" placeholder="First name" value="' + esc(ob.name) + '">' +
    '<label class="lbl">Age group</label>' + chips('age', [['4-7', '4 to 7'], ['8-12', '8 to 12'], ['13-17', '13 to 17'], ['adult', 'Adult']], ob.age) +
    '<label class="lbl">Reading</label>' + chips('reading', [['none', "Can't read yet"], ['some', 'Reads a little'], ['fluent', 'Reads well']], ob.reading) +
    '<label class="lbl">What will you play on?</label>' + chips('input', [['midi', 'Keyboard or piano with MIDI (USB-C)'], ['screen', 'On-screen keys for now']], ob.input) +
    '<p class="mut small">Acoustic pianos and keyboards without MIDI will work through the microphone in a later version.</p>' +
    '<label class="lbl">How many keys?</label>' + chips('keys', [['25', '25'], ['49', '37 to 49'], ['61', '61'], ['88', '76 to 88'], ['0', 'Not sure']], ob.keys) +
    '</div><button class="big" data-a="createprofile">Start learning</button>' +
    (store.profiles.length ? '<button class="ghost big" style="margin-top:8px" data-a="welcome">Back</button>' : ''));
  const inp = document.getElementById('obname') as HTMLInputElement | null;
  if (inp) inp.oninput = () => { ob.name = inp.value; };
}

/** Apply one tapped choice in the set-up form. */
export function setOnboarding(key: string, value: string): void {
  const nm = document.getElementById('obname') as HTMLInputElement | null;
  if (nm) ob.name = nm.value;
  if (key === 'age') { ob.age = value as Age; ob.reading = E.defaultReading(ob.age); }
  else if (key === 'reading') ob.reading = value as Reading;
  else if (key === 'input') ob.input = value as 'midi' | 'screen';
  else if (key === 'keys') ob.keys = value;
  viewOnboarding();
}
