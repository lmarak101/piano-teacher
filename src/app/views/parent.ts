import * as C from '../../content/index.js';
import { states, store } from '../state.js';
import { show } from '../ui.js';
import { esc } from '../util.js';

let gateAnswer = 0;
export function checkGate(v: number): boolean { return v === gateAnswer; }

export function parentGate(): void {
  const a = 6 + Math.floor(Math.random() * 4), b = 5 + Math.floor(Math.random() * 4);
  gateAnswer = a + b;
  show('<h1>Parent area</h1><div class="card"><p>Grown-ups only. What is ' + a + ' + ' + b + '?</p><input type="number" id="gate" inputmode="numeric"><button class="big" style="margin-top:10px" data-a="gateok">Open</button></div><button class="ghost big" data-a="welcome">Back</button>');
}

export function viewParent(): void {
  const rows = store.profiles.map(p => {
    const st = states(p), done = C.SKILLS.filter(s => st[s.id].mastered).length;
    const stuck = C.SKILLS.filter(s => st[s.id].failStreak >= 3 && !st[s.id].mastered).map(s => s.title);
    const detail = C.SKILLS.map(s => {
      const x = st[s.id];
      return '<tr><td>' + (s.kind === 'theory' ? '📖' : '🎹') + ' ' + esc(s.title) + '</td><td>' + (x.mastered ? '✓' : (x.attempts ? 'learning' : '-')) + '</td><td>' + Math.round(x.score * 100) + '%</td><td>' + x.attempts + '</td></tr>';
    }).join('');
    return '<div class="card"><div class="row spread"><h3>' + esc(p.name) + ' <span class="mut small">age ' + p.age + '</span></h3><span class="pill ok">' + done + '/' + C.SKILLS.length + '</span></div>' +
      '<p class="mut small">' + (p.sessions || 0) + ' sessions · ' + Math.round((p.seconds || 0) / 60) + ' min total' + (stuck.length ? ' · <span style="color:#ffb84d">Needs help: ' + stuck.map(esc).join(', ') + '</span>' : '') + '</p>' +
      '<table><tr><th>Skill</th><th></th><th>Score</th><th>Tries</th></tr>' + detail + '</table>' +
      '<div class="row" style="margin-top:8px"><button class="ghost" data-a="resetprofile" data-id="' + p.id + '">Reset progress</button><button class="danger" data-a="delprofile" data-id="' + p.id + '">Remove learner</button></div></div>';
  }).join('');
  show('<h1>Parent area</h1>' + (rows || '<p class="mut">No learners yet.</p>') +
    '<div class="card"><h3>About this prototype</h3><p class="mut small">All lessons are marked <b>pending teacher review</b>. Progress is saved only on this phone, in this browser. Nothing is sent anywhere.</p>' +
    '<button class="ghost" data-a="export">Show my progress data</button><div id="exp"></div></div>' +
    '<button class="big" data-a="welcome">Back</button>');
}
