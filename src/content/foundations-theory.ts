import type { Hand, Skill } from '../core/index.js';
import { COLORS, FINGER_NAMES, GROUP_CLUE, HAND_COLORS, KID_CLUE, WHITE, choice, choiceOpts, pick, shuffled, tap } from './helpers.js';

/** Foundations, Learn sessions: the keyboard, posture, hands and finger numbers, black-key groups and note names. */
export const foundationsTheory: Skill[] = [
  {
    id: 'th1', kind: 'theory', stage: 'Foundations', sticker: '🎹', title: 'Meet the keyboard', prereqs: [], maxLevel: 1, reviewed: false,
    blurb: 'White keys, black keys, and low and high sounds.',
    lesson: [
      { title: 'This is a piano keyboard', text: 'A piano keyboard has white keys and black keys. Press a key and it makes a sound. Try pressing one now.', kid: 'This is a piano! A piano has WHITE keys and BLACK keys. Can you press a white key? Now press a black key!',
        vis: { k: 'kb', lo: 60, hi: 72 }, tap: [{ mode: 'any' }] },
      { title: 'Low sounds and high sounds', text: 'Keys on the left make low, deep sounds. Keys on the right make high, bright sounds. Press a key on the left, then a key on the right.', kid: 'The keys on the left make LOW sounds, like a big bear. The keys on the right make HIGH sounds, like a little bird. Can you press a LOW key? Now press a HIGH key!',
        vis: { k: 'kb', lo: 48, hi: 72, zones: [{ lo: 48, hi: 59, color: '#4ea1ff' }, { lo: 60, hi: 72, color: '#ff9f43' }] }, tap: [{ mode: 'range', lo: 48, hi: 55 }, { mode: 'range', lo: 65, hi: 72 }] },
      { title: 'Going up and down', text: 'Moving to the right, the sounds go UP. Moving to the left, the sounds go DOWN. Press the speaker to listen.', kid: 'Listen! Going right makes the sound go UP, like climbing stairs. Going left makes the sound go DOWN, like sliding down.',
        vis: { k: 'kb', lo: 60, hi: 72, light: [60, 62, 64, 65, 67, 69, 71, 72] }, play: { notes: [60, 62, 64, 65, 67, 69, 71, 72] }, auto: true },
      { title: 'Black keys come in groups', text: 'Look at the black keys. They come in groups of two and groups of three. These groups help us find our way around the keyboard.', kid: 'Look! The black keys sit in little groups. First a group of TWO. Then a group of THREE.',
        vis: { k: 'kb', lo: 60, hi: 72, light: [61, 63, 66, 68, 70] } },
      { title: 'The pattern repeats', text: 'The same pattern repeats along the whole keyboard. A full-size piano has 88 keys.', kid: 'The black keys make the same pattern again and again. Two, then three. Two, then three. A big piano has 88 keys!',
        vis: { k: 'kb', lo: 48, hi: 72 } }
    ],
    gen: function (level, r) {
      let pool = [
        () => { return tap('Tap a LOW key, one on the left.', 'Tap a LOW key! Low keys are on the left.', { mode: 'range', lo: 48, hi: 55 }, { lo: 48, hi: 72 }); },
        () => { return tap('Tap a HIGH key, one on the right.', 'Tap a HIGH key! High keys are on the right.', { mode: 'range', lo: 65, hi: 72 }, { lo: 48, hi: 72 }); },
        () => { return tap('Tap a black key.', 'Tap a black key!', { mode: 'black' }, { lo: 60, hi: 72 }); },
        () => { return tap('Tap a white key.', 'Tap a white key!', { mode: 'white' }, { lo: 60, hi: 72 }); },
        () => { return choice('Keys on the right of the keyboard make…', 'Keys on the right sound…', 'high sounds', ['low sounds'], r); },
        () => { return choice('Keys on the left of the keyboard make…', 'Keys on the left sound…', 'low sounds', ['high sounds'], r); }
      ];
      if (level >= 1) pool.push(function () {
        let a = pick([48, 50, 52, 53, 55, 57], r), b = a + pick([7, 9, 12, 14], r), up = r() < 0.5;
        let first = up ? a : b, second = up ? b : a;
        return choiceOpts('Press 🔊 on each sound. Which sound is HIGHER?', 'Listen. Which one is HIGHER?',
          [{ text: 'First sound', play: { notes: [first] } }, { text: 'Second sound', play: { notes: [second] } }], up ? 1 : 0, r);
      }, function () {
        let a = pick([48, 50, 52, 53, 55, 57], r), b = a + pick([7, 9, 12, 14], r), up = r() < 0.5;
        let first = up ? a : b, second = up ? b : a;
        return choiceOpts('Press 🔊 on each sound. Which sound is LOWER?', 'Listen. Which one is LOWER?',
          [{ text: 'First sound', play: { notes: [first] } }, { text: 'Second sound', play: { notes: [second] } }], up ? 0 : 1, r);
      });
      return pick(pool, r)();
    }
  },
  {
    id: 'th2', kind: 'theory', stage: 'Foundations', sticker: '🧘', title: 'Sit and shape your hands', prereqs: ['th1'], maxLevel: 0, reviewed: false,
    blurb: 'How to sit, and how to hold your hands and fingers.',
    lesson: [
      { title: 'Sit tall', text: 'Sit up straight near the front of the chair, with your feet flat on the floor. Your back is tall but relaxed.', kid: 'Sit up TALL, like a tree. Tall and straight! Now put your feet FLAT on the floor.', vis: { k: 'big', text: '🪑' } },
      { title: 'Loose arms and wrists', text: 'Let your arms hang loose. Your elbows are about level with the keys. Keep your wrists soft, not too high and not too low.', kid: 'Make your arms FLOPPY like noodles. Noodle arms are soft and loose. Now make your WRISTS soft too!', vis: { k: 'big', text: '🍜' } },
      { title: 'Curved fingers', text: 'Curve your fingers as if you are holding a small bubble. Do not flatten them like pancakes.', kid: 'Pretend you are holding a tiny BUBBLE. Hold it gently. Your fingers are curvy, because they are holding a bubble!', vis: { k: 'big', text: '🫧' } },
      { title: 'Fingertips and thumbs', text: 'Press the keys with the tips of your fingers. Your thumb rests on its side, not flat.', kid: 'Press the keys with your FINGERTIPS. The tip of your finger touches the key. Your thumb sits on its side.', vis: { k: 'big', text: '👆' } },
      { title: 'Relax', text: 'If your hands feel tight or sore, stop and shake them out. Playing the piano should never hurt.', kid: 'Do your hands feel tight? Then SHAKE them out, like drying them after washing. Playing should never hurt!', vis: { k: 'big', text: '🙌' } }
    ],
    gen: function (level, r) {
      let q = [
        () => { return choice('How should your fingers look?', 'How should your fingers look?', 'Curved, like holding a bubble', ['Flat, like pancakes', 'Stiff and straight, like sticks'], r); },
        () => { return choice('Where should your feet go?', 'Where do your feet go?', 'Flat on the floor', ['Hanging in the air', 'Crossed under the chair'], r); },
        () => { return choice('How should your wrists feel?', 'How should your wrists feel?', 'Loose and relaxed', ['Tight and stiff', 'Pressed down hard'], r); },
        () => { return choice('What should you do if your hands feel sore?', 'Your hands feel tight. What do you do?', 'Stop and shake them out', ['Play even harder', 'Ignore it'], r); },
        () => { return choice('Which part of the finger presses the key?', 'Which part of your finger presses the key?', 'The fingertip', ['The whole flat finger', 'The knuckle'], r); }
      ];
      return pick(q, r)();
    }
  },
  {
    id: 'th3', kind: 'theory', stage: 'Foundations', sticker: '🖐️', title: 'Left hand, right hand, finger numbers', prereqs: ['th2'], maxLevel: 1, reviewed: false,
    blurb: 'Know your left from your right, and number your fingers.',
    lesson: [
      { title: 'Two hands', text: 'You have a left hand and a right hand. Your right hand is on your right side. Your left hand is on your left side. Wave your right hand!', kid: 'You have a RIGHT hand and a LEFT hand. Your right hand is on the right side of your body. Can you wave your right hand?', vis: { k: 'hands', hand: 'both' } },
      { title: 'A trick to remember', text: 'If you mix them up, put a small sticker or a pen mark on your right hand. R is for Right. L is for Left. We use orange for the right hand and blue for the left hand.', kid: 'Here is a trick! Put a sticker on your RIGHT hand. R is for Right. In this game, ORANGE is your right hand, and BLUE is your left hand.', vis: { k: 'hands', hand: 'both', sticker: true } },
      { title: 'Finger numbers', text: 'Each finger has a number. Thumb is 1, pointer is 2, middle is 3, ring is 4 and pinky is 5. Both hands use the same numbers.', kid: 'Each finger has a NUMBER. Your thumb is number 1. Then 2, 3, 4. Your pinky is number 5. Wiggle each finger as you say its number!', vis: { k: 'hands', hand: 'R', names: true } },
      { title: 'Which hand plays where?', text: 'Your right hand usually plays the higher keys on the right. Your left hand usually plays the lower keys on the left. Tap a key for each hand.', kid: 'Your RIGHT hand plays the high keys, the orange ones. Your LEFT hand plays the low keys, the blue ones. Can you tap an orange key? Now a blue key!',
        vis: { k: 'kb', lo: 48, hi: 72, zones: [{ lo: 48, hi: 59, color: '#4ea1ff' }, { lo: 60, hi: 72, color: '#ff9f43' }] }, tap: [{ mode: 'range', lo: 48, hi: 59 }, { mode: 'range', lo: 60, hi: 72 }] }
    ],
    gen: function (level, r) {
      let q = [
        function () { let n = pick([1, 2, 3, 4, 5], r); let wrong = shuffled([1, 2, 3, 4, 5].filter((x) => { return x !== n; }), r).slice(0, 2).map((x) => { return FINGER_NAMES[x]; });
          return choice('Which finger is number ' + n + '?', 'Which finger is number ' + n + '?', FINGER_NAMES[n], wrong, r, { abstract: true }); },
        function () { let n = pick([1, 2, 3, 4, 5], r); let wrong = shuffled([1, 2, 3, 4, 5].filter((x) => { return x !== n; }), r).slice(0, 2).map(String);
          return choice('What number is your ' + FINGER_NAMES[n].toLowerCase() + ' finger?', 'What number is the ' + FINGER_NAMES[n].toLowerCase() + '?', String(n), wrong, r); },
        () => { return choice('Which hand usually plays the high keys on the right?', 'Which hand plays the HIGH keys, the ones on the right?', 'Right hand', ['Left hand'], r); },
        () => { return choice('Which hand usually plays the low keys on the left?', 'Which hand plays the LOW keys, the ones on the left?', 'Left hand', ['Right hand'], r); }
      ];
      if (level >= 1) q.push(function () {
        const h: Hand = r() < 0.5 ? 'R' : 'L';
        return choice('Look down at your hands like this. Is this the left or the right hand?', 'Look at this hand. Is it the LEFT hand or the RIGHT hand?', h === 'R' ? 'Right hand' : 'Left hand', [h === 'R' ? 'Left hand' : 'Right hand'], r, { vis: { k: 'hands', hand: h, neutral: true } });
      }, function () {
        const h: Hand = r() < 0.5 ? 'R' : 'L';
        return choice('The hand colored ' + (h === 'R' ? 'orange' : 'blue') + ' is the…', 'Which hand is ' + (h === 'R' ? 'ORANGE' : 'BLUE') + '? Is it the left hand or the right hand?', h === 'R' ? 'Right hand' : 'Left hand', [h === 'R' ? 'Left hand' : 'Right hand'], r, { vis: { k: 'hands', hand: h } });
      });
      return pick(q, r)();
    }
  },
  {
    id: 'th4', kind: 'theory', stage: 'Foundations', sticker: '🔤', title: 'Black key groups and note names', prereqs: ['th1'], maxLevel: 2, reviewed: false,
    blurb: 'Use the black keys to find C, D, E, F, G, A and B.',
    lesson: [
      { title: 'Groups of black keys', text: 'The black keys come in a group of two, then a group of three. We use these groups to find the white keys.', kid: 'Two black keys, then three black keys. These groups are our MAP. The map helps us find every note!',
        vis: { k: 'kb', lo: 60, hi: 72, light: [61, 63, 66, 68, 70] } },
      { title: 'The music alphabet', text: 'Notes are named with the letters A B C D E F G. After G we start again at A. Press the speaker to hear them going up.', kid: 'Every key has a LETTER name. A, B, C, D, E, F, G. After G, we start again at A.',
        vis: { k: 'kb', lo: 60, hi: 72, labels: true }, play: { notes: [60, 62, 64, 65, 67, 69, 71, 72] }, auto: true },
      { title: 'Find C', text: 'C is the white key just left of the two black keys. Tap a C. The C near the middle of the piano is called Middle C.', kid: 'Let us find *C*! The C key sits just left of the TWO black keys. Can you tap a C?',
        vis: { k: 'kb', lo: 60, hi: 72, labels: true, light: [60, 72] }, tap: [{ mode: 'pc', pcs: [0] }] },
      { title: 'Find D and E', text: 'D sits in the middle of the two black keys. E is just right of them. Tap a D.', kid: 'Now let us find *D*! The D key sits in the MIDDLE of the two black keys. Can you tap a D?',
        vis: { k: 'kb', lo: 60, hi: 72, labels: true, light: [62] }, tap: [{ mode: 'pc', pcs: [2] }] },
      { title: 'Find F, G, A and B', text: 'F is just left of the three black keys. G and A sit between them. B is just right of the three black keys. Tap an F.', kid: 'Now let us find *F*! The F key sits just left of the THREE black keys. Can you tap an F?',
        vis: { k: 'kb', lo: 60, hi: 72, labels: true, light: [65, 67, 69, 71] }, tap: [{ mode: 'pc', pcs: [5] }] }
    ],
    gen: function (level, r) {
      if (level >= 1 && r() < 0.2) return choice('What letter comes after G?', 'What letter comes after G?', 'A', ['H', 'B'], r, { abstract: true });
      let pool = level === 0 ? ['C', 'F'] : (level === 1 ? ['C', 'D', 'E', 'F', 'G'] : ['C', 'D', 'E', 'F', 'G', 'A', 'B']);
      let n = pick(pool, r);
      return tap('Tap a note called ' + n + '.', 'Tap the key called *' + n + '*. Where is the ' + n + ' key? Tap it!', { mode: 'pc', pcs: [WHITE[n] % 12] }, { lo: 60, hi: 84 }, { nameOnly: n });
    }
  }
];
