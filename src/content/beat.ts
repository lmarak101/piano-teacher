import type { Skill } from '../core/index.js';
import { COLORS, FINGER_NAMES, GROUP_CLUE, HAND_COLORS, KID_CLUE, WHITE, choice, choiceOpts, pick, shuffled, tap } from './helpers.js';

/** Foundations: the beat, the metronome, and short / long / very long sounds (Learn then Play). */
export const beatSkills: Skill[] = [
  {
    id: 'th5', kind: 'theory', stage: 'Foundations', sticker: '⏱️', title: 'The beat and the metronome', prereqs: ['th1'], maxLevel: 1, reviewed: false,
    blurb: 'Learn about the steady beat, counting, and the metronome.',
    lesson: [
      { title: 'Music has a beat', text: 'Most music has a steady beat, like a clock ticking or a heartbeat. You can tap your foot to it. Press the speaker and tap along.', kid: 'Music has a BEAT, like a heartbeat. The beat is steady. Tap a key along with the beat!',
        vis: { k: 'beats', count: 4 }, play: { clicks: { bpm: 60, count: 4 } }, auto: true },
      { title: 'Counting the beat', text: 'We count beats like this: 1 2 3 4, 1 2 3 4. Listen and count along.', kid: 'Let us COUNT the beats together. One, two, three, four. Count with me!',
        vis: { k: 'beats', count: 4 }, play: { clicks: { bpm: 60, count: 8 } } },
      { title: 'The metronome', text: 'A metronome is a tool that ticks a steady beat for you, so you can keep time while you play. Many phones and apps have one. We will use one in this app.', kid: 'A METRONOME is a ticking helper. It ticks to keep the beat steady, so you do not have to.',
        vis: { k: 'big', text: '⏱️' }, play: { clicks: { bpm: 72, count: 4 } } },
      { title: 'Fast and slow', text: 'How fast or slow the beat is, is called the tempo. We count it in beats per minute (BPM). Fast ticks mean a fast tempo. Slow ticks mean a slow tempo. Listen to slow, then fast.', kid: 'Listen! First the ticks are SLOW. Then the ticks are FAST. Can you hear the difference?',
        vis: { k: 'beats', count: 4 }, play: { clicks: { bpm: 60, count: 4, then: { bpm: 120, count: 8 } } } }
    ],
    gen: function (level, r) {
      let q = [
        () => { return choice('What does a metronome do?', 'What does a metronome do?', 'Ticks a steady beat', ['Plays the melody for you', 'Makes the piano louder'], r, { abstract: true }); },
        () => { return choice('Count the beats: 1 2 3 4. How many beats is that?', 'Count: 1 2 3 4. How many beats?', '4', ['2', '3'], r, { abstract: true }); },
        () => { return choice('The tempo is…', 'The tempo is how…', 'how fast or slow the beat is', ['how loud the music is', 'how high the notes are'], r, { abstract: true }); }
      ];
      if (level >= 1) q.push(function () {
        let slow = pick([54, 60, 66], r), fast = pick([100, 112, 120], r), fastFirst = r() < 0.5;
        let a = { text: 'Beat A', play: { clicks: { bpm: fastFirst ? fast : slow, count: 4 } } }, b = { text: 'Beat B', play: { clicks: { bpm: fastFirst ? slow : fast, count: 4 } } };
        return choiceOpts('Press 🔊 on each beat. Which beat is FASTER?', 'Listen. Which beat is FASTER?', [a, b], fastFirst ? 0 : 1, r);
      });
      return pick(q, r)();
    }
  },
  {
    id: 'f5', kind: 'practical', stage: 'Foundations', sticker: '🥁', title: 'Steady beat', prereqs: ['th5', 'f1'], maxLevel: 2, reviewed: false,
    blurb: 'Tap any key right on the beat.',
    gen: function (level) {
      let bpm = [60, 72, 72][level], beats = [4, 4, 8][level];
      return { type: 'rhythm', bpm: bpm, pattern: Array.apply(null, Array(beats)).map(() => { return 1; }),
        prompt: 'Listen to the clicks. Then tap any key on every beat.', kid: 'Now it is your turn! Tap a key every time you hear a CLICK.',
        voice: 'Listen to the clicks. Then tap any key on every beat.' };
    }
  },
  {
    id: 'th6', kind: 'theory', stage: 'Foundations', sticker: '📏', title: 'Short, long and very long', prereqs: ['th5'], maxLevel: 2, reviewed: false,
    blurb: 'Learn how long notes last, counted in beats.',
    lesson: [
      { title: 'Notes have lengths', text: 'Some notes are short and some are long. We measure how long a note lasts in beats.', kid: 'Some sounds are SHORT and quick. Some sounds are LONG and slow. Listen for short and long!',
        vis: { k: 'blocks', pattern: [1, 2, 4] } },
      { title: 'Short = 1 beat', text: 'A short note lasts 1 beat. Its musical name is a quarter note. Listen to it with the beat.', kid: 'Listen! A SHORT sound is quick. It lasts just one beat.',
        vis: { k: 'blocks', pattern: [1] }, play: { pattern: [1], bpm: 60, clicks: true }, auto: true },
      { title: 'Long = 2 beats', text: 'A long note lasts 2 beats. Its musical name is a half note. Count 1, 2 while it sounds.', kid: 'A LONG sound lasts two beats. Count with me: one, two. It is longer than a short sound!',
        vis: { k: 'blocks', pattern: [2] }, play: { pattern: [2], bpm: 60, clicks: true } },
      { title: 'Very long = 4 beats', text: 'A very long note lasts 4 beats. Its musical name is a whole note. Count 1, 2, 3, 4 while it sounds.', kid: 'A VERY LONG sound lasts four beats. Count with me: one, two, three, four. It is the longest sound!',
        vis: { k: 'blocks', pattern: [4] }, play: { pattern: [4], bpm: 60, clicks: true } },
      { title: 'Put them together', text: 'Here are short, long and very long notes one after another. Listen and count along.', kid: 'Now listen to all three. First a short sound, then a long sound, then a very long sound. Count along!',
        vis: { k: 'blocks', pattern: [1, 2, 4] }, play: { pattern: [1, 2, 4], bpm: 72, clicks: true } }
    ],
    gen: function (level, r) {
      let q = [
        () => { return choice('How many beats does a LONG note last?', 'How many beats is a LONG sound?', '2 beats', ['1 beat', '4 beats'], r); },
        () => { return choice('How many beats does a SHORT note last?', 'How many beats is a SHORT sound?', '1 beat', ['2 beats', '4 beats'], r); },
        () => { return choice('How many beats does a VERY LONG note last?', 'How many beats is a VERY LONG sound?', '4 beats', ['1 beat', '2 beats'], r); },
        function () {
          const words: [number, string][] = [[1, 'SHORT'], [2, 'LONG'], [4, 'VERY LONG']]; const w = pick(words, r);
          return choiceOpts('Which block is the ' + w[1] + ' note?', 'Which one is ' + w[1] + '?', [{ text: '', pattern: [1] }, { text: '', pattern: [2] }, { text: '', pattern: [4] }], [1, 2, 4].indexOf(w[0]), r, { blocks: true });
        }
      ];
      if (level >= 1) q.push(function () {
        let pats = [[1, 1, 2], [2, 1, 1], [1, 2, 1], [2, 2], [4], [1, 1, 1, 1]], i = Math.floor(r() * pats.length), o = [i];
        while (o.length < 3) { let j = Math.floor(r() * pats.length); if (o.indexOf(j) < 0) o.push(j); }
        let opts = o.map((k) => { return { text: '', pattern: pats[k] }; });
        return choiceOpts('Press 🔊 and listen. Which blocks match what you hear?', 'Listen. Which blocks do you hear?', opts, 0, r, { blocks: true, play: { pattern: pats[i], bpm: 72, clicks: true } });
      });
      if (level >= 2) q.push(function () {
        return choice('What is a 1-beat note called?', 'What is the 1-beat note called?', 'A quarter note', ['A half note', 'A whole note'], r, { abstract: true });
      }, function () {
        return choice('What is a 4-beat note called?', 'What is the 4-beat note called?', 'A whole note', ['A quarter note', 'A half note'], r, { abstract: true });
      });
      return pick(q, r)();
    }
  },
  {
    id: 'f6', kind: 'practical', stage: 'Foundations', sticker: '🐢', title: 'Long and short sounds', prereqs: ['f5', 'th6'], maxLevel: 2, reviewed: false,
    blurb: 'Tap short sounds (1 beat) and long sounds (2 beats).',
    gen: function (level, r) {
      let sets = [
        [[1, 1, 1, 1], [2, 2]],
        [[1, 1, 2], [2, 1, 1], [1, 2, 1]],
        [[2, 1, 1, 2, 2], [1, 1, 2, 4], [2, 2, 1, 1, 2]]
      ];
      let p = pick(sets[level], r);
      return { type: 'rhythm', bpm: 64, pattern: p, showPattern: true,
        prompt: 'Tap the pattern. A short block is 1 beat. A long block is 2 beats.', kid: 'Tap the blocks to hear them. The small block is a short sound. The big blocks are longer sounds.',
        voice: 'Tap the pattern. Short blocks are one beat. Long blocks are two beats.' };
    }
  }
];
