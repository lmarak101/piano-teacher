import type { Skill } from '../core/index.js';
import { COLORS, FINGER_NAMES, GROUP_CLUE, HAND_COLORS, KID_CLUE, WHITE, choice, choiceOpts, pick, shuffled, tap } from './helpers.js';

/** Beginner: staff reading, left hand and the first three songs. */
export const beginnerSkills: Skill[] = [
  {
    id: 'th7', kind: 'theory', stage: 'Beginner', sticker: '📖', title: 'Reading the staff', prereqs: ['th4', 'th3'], maxLevel: 1, reviewed: false,
    blurb: 'How notes are written down, and what the staff and clefs are.',
    lesson: [
      { title: 'The staff', text: 'Music is written on five lines called the staff. Notes sit on the lines or in the spaces between them.', kid: 'Music is written on FIVE lines. The notes sit on the lines, or in the spaces between the lines.',
        vis: { k: 'staff', notes: [64, 67], clef: 'treble' } },
      { title: 'Higher and lower', text: 'Higher notes are written higher on the staff. Lower notes are written lower. Press the speaker to hear C D E F G going up.', kid: 'Listen! A note up HIGH on the lines is a high sound. A note down LOW is a low sound.',
        vis: { k: 'staff', notes: [60, 62, 64, 65, 67], clef: 'treble', names: true }, play: { notes: [60, 62, 64, 65, 67] }, auto: true },
      { title: 'Treble clef', text: 'The treble clef is for higher notes. They are usually played with the right hand.', kid: 'This is the TREBLE clef. It is for high notes. High notes are played by your right hand.',
        vis: { k: 'staff', notes: [64, 65, 67], clef: 'treble', names: true } },
      { title: 'Bass clef', text: 'The bass clef is for lower notes. They are usually played with the left hand.', kid: 'This is the BASS clef. It is for low notes. Low notes are played by your left hand.',
        vis: { k: 'staff', notes: [48, 50, 52, 53, 55], clef: 'bass', names: true } },
      { title: 'Middle C', text: 'Middle C sits on a little extra line below the treble staff, called a ledger line. Tap Middle C on the keyboard.', kid: 'This is MIDDLE C. It sits just below the lines, on its own little line. Can you tap Middle C?',
        vis: { k: 'staff', notes: [60], clef: 'treble', names: true, kb: { lo: 60, hi: 72 } }, tap: [{ mode: 'note', note: 60 }] }
    ],
    gen: function (level, r) {
      let q = [
        function () { let pool = level === 0 ? [60, 62, 64] : [60, 62, 64, 65, 67], n = pick(pool, r);
          return tap('Look at the note. Tap the matching key.', 'Which key is it? Tap it!', { mode: 'note', note: n }, { lo: 60, hi: 72 }, { vis: { k: 'staff', notes: [n], clef: 'treble' }, readMode: true }); },
        () => { return choice('Which clef is usually for the right hand?', 'Which clef is for the RIGHT hand?', 'Treble clef', ['Bass clef'], r, { abstract: true }); },
        () => { return choice('Which clef is usually for the left hand?', 'Which clef is for the LEFT hand?', 'Bass clef', ['Treble clef'], r, { abstract: true }); },
        () => { return choice('A note written higher on the staff sounds…', 'A note higher on the staff sounds…', 'higher', ['lower'], r); }
      ];
      if (level >= 1) q.push(function () { let n = pick([60, 62, 64, 65, 67], r);
        return tap('Look at the note. Tap the matching key.', 'Which key is it? Tap it!', { mode: 'note', note: n }, { lo: 60, hi: 72 }, { vis: { k: 'staff', notes: [n], clef: 'treble' }, readMode: true }); });
      return pick(q, r)();
    }
  },
  {
    id: 'b1', kind: 'practical', stage: 'Beginner', sticker: '🦉', title: 'Left hand five fingers', prereqs: ['f4'], maxLevel: 4, reviewed: false,
    blurb: 'Pinky on the low C, then play up with your left hand.',
    gen: function (level) {
      let up = [48, 50, 52, 53, 55], f = [5, 4, 3, 2, 1];
      let sets = [
        { t: up.slice(0, 2), f: f.slice(0, 2), s: 'Left hand. Pinky (5) on the low C. Play 5, 4.', k: 'Left hand! Pinky, then ring finger.' },
        { t: up.slice(0, 3), f: f.slice(0, 3), s: 'Left hand. Play 5, 4, 3.', k: 'Left hand! 5, 4, 3.' },
        { t: up, f: f, s: 'Left hand. Play C, D, E, F, G going up.', k: 'Left hand! All five fingers.' },
        { t: up.slice().reverse(), f: f.slice().reverse(), s: 'Left hand. Come down: G, F, E, D, C.', k: 'Left hand! Come back down.' },
        { t: up.concat(up.slice(0, 4).reverse()), f: f.concat(f.slice(0, 4).reverse()), s: 'Left hand. Up and down.', k: 'Left hand! Up, then down.' }
      ];
      let o = sets[level];
      return { type: 'seq', targets: o.t, fingers: o.f, hand: 'L', clef: 'bass', showStaff: true, prompt: o.s, kid: o.k, voice: o.s, hint: true,
        setup: { hand: 'L', fingerNotes: up.slice().reverse(), confirmNote: 48, title: 'Left hand: get ready',
          text: 'Put your left pinky (5) on the low C. Rest one finger on each of the next white keys: 4 on D, 3 on E, 2 on F and your thumb (1) on G. Then press the key under your pinky.',
          kid: 'This is your LEFT hand. Put your little finger on the low red key. Then one finger on each key. Now press the key under your little finger!' } };
    }
  },
  {
    id: 'b2', kind: 'practical', stage: 'Beginner', sticker: '🍞', title: 'Hot Cross Buns', prereqs: ['f4'], maxLevel: 2, reviewed: false,
    blurb: 'Your first tune. A traditional song.',
    gen: function (level) {
      let A = [64, 62, 60], B = [60, 60, 60, 60, 62, 62, 62, 62];
      let all = A.concat(A, B, A);
      let t = level === 0 ? A : (level === 1 ? A.concat(A) : all);
      let s = level === 0 ? 'Right hand. Play the start of Hot Cross Buns: E, D, C.' : (level === 1 ? 'Right hand. Play the first two lines of Hot Cross Buns.' : 'Right hand. Play all of Hot Cross Buns.');
      return { type: 'seq', targets: t, hand: 'R', clef: 'treble', showStaff: true, prompt: s, kid: level === 0 ? 'Play the start of the song!' : 'Play the song!', voice: s, hint: true,
        fingers: t.map((n) => { return ({ 60: 1, 62: 2, 64: 3 } as Record<number, number>)[n]; }) };
    }
  },
  {
    id: 'b3', kind: 'practical', stage: 'Beginner', sticker: '🐑', title: 'Mary Had a Little Lamb', prereqs: ['b2'], maxLevel: 2, reviewed: false,
    blurb: 'A longer tune with a jump at the end.',
    gen: function (level) {
      let l1 = [64, 62, 60, 62, 64, 64, 64], l2 = [62, 62, 62, 64, 67, 67], l3 = [64, 62, 60, 62, 64, 64, 64, 64, 62, 62, 64, 62, 60];
      let all = l1.concat(l2, l3);
      let t = level === 0 ? l1 : (level === 1 ? l1.concat(l2) : all);
      let s = level === 0 ? 'Right hand. Play the start of Mary Had a Little Lamb.' : (level === 1 ? 'Right hand. Play the first half of Mary Had a Little Lamb.' : 'Right hand. Play all of Mary Had a Little Lamb.');
      return { type: 'seq', targets: t, hand: 'R', clef: 'treble', showStaff: true, prompt: s, kid: 'Play the song!', voice: s, hint: true,
        fingers: t.map((n) => { return ({ 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } as Record<number, number>)[n]; }) };
    }
  },
  {
    id: 'b4', kind: 'practical', stage: 'Beginner', sticker: '👀', title: 'Reading notes on the staff', prereqs: ['th7', 'f3', 'f4'], maxLevel: 2, reviewed: false,
    blurb: 'See a note on the staff and play it on your keyboard.',
    gen: function (level, r) {
      let pool = level === 0 ? [60, 62, 64] : [60, 62, 64, 65, 67];
      let n = level === 2 ? 3 : 1, t = [];
      for (let i = 0; i < n; i++) t.push(pick(pool, r));
      return { type: 'seq', targets: t, clef: 'treble', showStaff: true, readMode: true,
        prompt: n === 1 ? 'Look at the note on the staff. Play it on your keyboard.' : 'Play these three notes.', kid: 'Look at the note. Play it!',
        voice: n === 1 ? 'Look at the note on the lines. Play it on the keyboard.' : 'Play these three notes in order.', hint: 'onFail' };
    }
  },
  {
    id: 'b5', kind: 'practical', stage: 'Beginner', sticker: '🎶', title: 'Ode to Joy', prereqs: ['b3'], maxLevel: 2, reviewed: false,
    blurb: 'A famous melody by Beethoven. Public domain.',
    gen: function (level) {
      let l1 = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62];
      let l2 = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 62, 60, 60];
      let t = level === 0 ? l1.slice(0, 8) : (level === 1 ? l1 : l1.concat(l2));
      let s = level === 0 ? 'Right hand. Play the start of Ode to Joy.' : (level === 1 ? 'Right hand. Play the first line of Ode to Joy.' : 'Right hand. Play all of Ode to Joy.');
      return { type: 'seq', targets: t, hand: 'R', clef: 'treble', showStaff: true, prompt: s, kid: 'Play the song!', voice: s, hint: true,
        fingers: t.map((n) => { return ({ 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } as Record<number, number>)[n]; }) };
    }
  }
];
