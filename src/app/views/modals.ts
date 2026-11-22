import * as C from '../../content/index.js';
import * as E from '../../core/index.js';
import { me, states, skillTitle } from '../state.js';
import { modal } from '../ui.js';
import { esc } from '../util.js';

export function skillModal(id: string): void {
  const p = me(), all = states(p), s = C.skillById(id), st = all[id];
  const avail = E.available(C.SKILLS, all).some(a => a.id === id);
  const can = st.mastered || avail;
  modal('<h3>' + (s.kind === 'theory' ? '📖 ' : '🎹 ') + esc(s.title) + '</h3><p class="mut">' + esc(s.blurb) + '</p>' +
    '<p class="mut small">' + (s.kind === 'theory' ? 'Learn skill (on-screen piano)' : 'Play skill (your own keyboard)') + ' · Score ' + Math.round(st.score * 100) + '% · ' + st.attempts + ' attempts' + (st.mastered ? ' · mastered' : '') + '</p>' +
    (can ? (s.lesson ? '<button class="ghost big" style="margin-bottom:8px" data-a="openlesson" data-id="' + id + '">📖 Show the lesson</button>' : '') +
      '<button class="big" data-a="practiceskill" data-id="' + id + '">' + (s.kind === 'theory' ? 'Practise with questions' : 'Practise this') + '</button>' +
      (!st.mastered ? '<button class="ghost big" style="margin-top:8px" data-a="testout" data-id="' + id + '">I already know this: test out</button>' : '')
      : '<p>Finish these first: ' + s.prereqs.filter(q => !all[q].mastered).map(skillTitle).map(esc).join(', ') + '.</p>') +
    '<button class="ghost big" style="margin-top:8px" data-a="closemodal">Close</button>');
}

export function settingsModal(): void {
  const p = me();
  modal('<h3>Settings for ' + esc(p.name) + '</h3><label class="lbl">Spoken instructions</label>' +
    '<div class="chips"><span class="chip' + (p.voice ? ' on' : '') + '" data-a="setvoice" data-v="1">On</span><span class="chip' + (!p.voice ? ' on' : '') + '" data-a="setvoice" data-v="0">Off</span></div>' +
    '<label class="lbl">Reading level</label><div class="chips">' + ([['none', "Can't read yet"], ['some', 'Reads a little'], ['fluent', 'Reads well']] as [string, string][]).map(o =>
      '<span class="chip' + (p.reading === o[0] ? ' on' : '') + '" data-a="setreading" data-v="' + o[0] + '">' + o[1] + '</span>').join('') + '</div>' +
    '<label class="lbl">Input</label><div class="chips"><span class="chip' + (p.input === 'midi' ? ' on' : '') + '" data-a="setinput" data-v="midi">MIDI keyboard</span><span class="chip' + (p.input === 'screen' ? ' on' : '') + '" data-a="setinput" data-v="screen">On-screen keys</span></div>' +
    '<button class="ghost big" style="margin-top:14px" data-a="closemodal">Done</button>');
}
