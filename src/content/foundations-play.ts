import type { Skill } from '../core/index.js';
import { COLORS, FINGER_NAMES, GROUP_CLUE, HAND_COLORS, KID_CLUE, WHITE, choice, choiceOpts, pick, shuffled, tap } from './helpers.js';

/** Foundations, Play sessions: finding notes and the right hand. */
export const foundationsPlay: Skill[] = [
  {
    id: 'f1', kind: 'practical', stage: 'Foundations', sticker: '🔴', title: 'Find the note C', prereqs: ['th4'], maxLevel: 0, reviewed: false,
    blurb: 'Find C on your own keyboard.',
    gen: function () {
      return { type: 'find', targets: [60], pitchClassOnly: true,
        prompt: 'Find a C on your piano. It is the white key just left of the two black keys.',
        kid: 'Find *C*! The C key is just left of the TWO black keys. Can you press a C?',
        voice: 'Find the note C on your piano. It is the white key just left of the two black keys.' };
    }
  },
  {
    id: 'f2', kind: 'practical', stage: 'Foundations', sticker: '⚫', title: 'Black key groups', prereqs: ['f1'], maxLevel: 2, reviewed: false,
    blurb: 'Use the groups of two and three black keys to find your way around your piano.',
    gen: function (level, r) {
      let pool = level === 0 ? ['C', 'F'] : (level === 1 ? ['C', 'D', 'E', 'F'] : ['C', 'D', 'E', 'F', 'G', 'A', 'B']);
      let n = pick(pool, r);
      return { type: 'find', targets: [WHITE[n]], pitchClassOnly: true,
        prompt: 'Find ' + GROUP_CLUE[n] + '.', kid: (n.length === 1 && KID_CLUE[n]) || ('Find ' + GROUP_CLUE[n] + '.'), voice: 'Find ' + GROUP_CLUE[n] + '.' };
    }
  },
  {
    id: 'f3', kind: 'practical', stage: 'Foundations', sticker: '🅰️', title: 'Names of the white keys', prereqs: ['f2'], maxLevel: 2, reviewed: false,
    blurb: 'Find the notes A to G on your own keyboard.',
    gen: function (level, r) {
      let pool = level === 0 ? ['C', 'D', 'E'] : (level === 1 ? ['C', 'D', 'E', 'F', 'G'] : ['C', 'D', 'E', 'F', 'G', 'A', 'B']);
      let n = pick(pool, r);
      return { type: 'find', targets: [WHITE[n]], pitchClassOnly: true,
        prompt: 'Play the note ' + n + '.', kid: 'Play the key called *' + n + '*. Can you find the ' + n + ' key and press it?', voice: 'Find the note called ' + n + '.', nameOnly: n };
    }
  },
  {
    id: 'f4', kind: 'practical', stage: 'Foundations', sticker: '🌟', title: 'Right hand five fingers', prereqs: ['f3', 'th3'], maxLevel: 4, reviewed: false,
    blurb: 'Put your right thumb on C and play with your fingers.',
    gen: function (level) {
      let up = [60, 62, 64, 65, 67], f = [1, 2, 3, 4, 5];
      let sets = [
        { t: up.slice(0, 2), f: f.slice(0, 2), s: 'Right hand. Thumb (1) on C. Play 1, 2.', k: 'Right hand! Thumb, then pointer.' },
        { t: up.slice(0, 3), f: f.slice(0, 3), s: 'Right hand. Play 1, 2, 3.', k: 'Right hand! 1, 2, 3.' },
        { t: up, f: f, s: 'Right hand. Play C, D, E, F, G going up.', k: 'Right hand! All five fingers.' },
        { t: up.slice().reverse(), f: f.slice().reverse(), s: 'Right hand. Come back down: G, F, E, D, C.', k: 'Right hand! Come back down.' },
        { t: up.concat(up.slice(0, 4).reverse()), f: f.concat(f.slice(0, 4).reverse()), s: 'Right hand. Up and down: C to G and back to C.', k: 'Right hand! Up, then down.' }
      ];
      let o = sets[level];
      return { type: 'seq', targets: o.t, fingers: o.f, hand: 'R', clef: 'treble', showStaff: true, prompt: o.s, kid: o.k, voice: o.s, hint: true,
        setup: { hand: 'R', fingerNotes: up, confirmNote: 60, title: 'Right hand: get ready',
          text: 'Put your right thumb (1) on Middle C. Rest one finger on each of the next white keys: 2 on D, 3 on E, 4 on F and 5 on G. Then press the key under your thumb.',
          kid: 'This is your RIGHT hand. Put your thumb on the red key. Then put one finger on each key. Now press the key under your thumb!' } };
    }
  }
];
