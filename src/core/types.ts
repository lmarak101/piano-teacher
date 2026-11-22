/** Shared types for the teaching engine, the lesson content and the app. */

export type Age = '4-7' | '8-12' | '13-17' | 'adult';
export type Reading = 'none' | 'some' | 'fluent';
export type SkillKind = 'theory' | 'practical';
export type Stage = 'Foundations' | 'Beginner';
export type Hand = 'R' | 'L';
export type Rng = () => number;

/** Which tapped notes satisfy a quiz question. Plain data so content stays testable. */
export type AcceptRule =
  | { mode: 'any' }
  | { mode: 'black' }
  | { mode: 'white' }
  | { mode: 'range'; lo: number; hi: number }
  | { mode: 'pc'; pcs: number[] }
  | { mode: 'note'; note: number };

/** A sound the app can play: notes, a metronome count, or a rhythm pattern. */
export type SoundSpec =
  | { notes: number[] }
  | { clicks: { bpm: number; count: number; then?: { bpm: number; count: number } } }
  | { pattern: number[]; bpm: number; note?: number; clicks?: boolean };

/** What is drawn above the keys in a lesson step or quiz question. */
export type Vis =
  | { k: 'kb'; lo: number; hi: number; light?: number[]; zones?: { lo: number; hi: number; color: string }[]; labels?: boolean }
  | { k: 'hands'; hand: Hand | 'both'; names?: boolean; sticker?: boolean; neutral?: boolean; keys?: boolean }
  | { k: 'blocks'; pattern: number[] }
  | { k: 'staff'; notes: number[]; clef?: 'treble' | 'bass'; names?: boolean; kb?: { lo: number; hi: number } }
  | { k: 'big'; text: string }
  | { k: 'beats'; count?: number };

export interface LessonStep {
  title: string;
  text: string;
  kid: string;
  vis?: Vis;
  play?: SoundSpec;
  /** Learner must satisfy every rule on the on-screen keys before moving on. */
  tap?: AcceptRule[];
  /** Play `play` automatically when the step opens. */
  auto?: boolean;
}

export interface QuizOption {
  text: string;
  play?: SoundSpec;
  pattern?: number[];
}

export interface HandSetup {
  hand: Hand;
  fingerNotes: number[];
  confirmNote: number;
  title: string;
  text: string;
  kid: string;
}

/** One question / task. The `type` says how it is answered. */
export interface Exercise {
  type: 'quiz' | 'find' | 'seq' | 'rhythm';
  skillId?: string;
  level?: number;
  kind?: SkillKind;
  prompt: string;
  kid: string;
  voice?: string;
  /** Hard words / ideas: skipped for learners who cannot read. */
  abstract?: boolean;

  // quiz
  qtype?: 'choice' | 'tap';
  options?: QuizOption[];
  correct?: number;
  accept?: AcceptRule;
  kb?: { lo: number; hi: number };
  vis?: Vis;
  play?: SoundSpec;
  blocks?: boolean;

  // find / seq
  targets?: number[];
  pitchClassOnly?: boolean;
  maxMisses?: number;
  fingers?: number[];
  hand?: Hand;
  clef?: 'treble' | 'bass';
  showStaff?: boolean;
  readMode?: boolean;
  hint?: boolean | 'onFail';
  nameOnly?: string;
  setup?: HandSetup;

  // rhythm
  pattern?: number[];
  bpm?: number;
  showPattern?: boolean;
}

export interface Skill {
  id: string;
  kind: SkillKind;
  stage: Stage;
  sticker: string;
  title: string;
  prereqs: string[];
  maxLevel: number;
  /** Set to true once a piano teacher has reviewed this lesson. */
  reviewed: boolean;
  blurb: string;
  lesson?: LessonStep[];
  gen: (level: number, r: Rng) => Exercise;
}

export interface SkillState {
  score: number;
  attempts: number;
  wins: number;
  failStreak: number;
  mastered: boolean;
  lastSeen: number;
  history: number[];
  masteredAt?: number;
}
export type SkillStates = Record<string, SkillState>;

export interface MasteryConfig { minAttempts: number; threshold: number }

export interface PickContext { counter: number; lastSkillId: string | null; sameCount: number }
export interface Pick {
  skillId: string;
  mode: 'learn' | 'review' | 'support';
  reason: 'next' | 'step-back' | 'spaced' | 'all-done';
  from?: string;
}

/** A saved learner. */
export interface Profile {
  id: string;
  name: string;
  age: Age;
  reading: Reading;
  input: 'midi' | 'screen';
  keys: string;
  voice: boolean;
  states: SkillStates;
  lessons: Record<string, boolean>;
  ctx?: Partial<Record<SkillKind, { last: string | null; same: number }>>;
  counter: number;
  sessions: number;
  seconds: number;
  created: number;
  lastKind?: SkillKind | null;
}
export interface Store { profiles: Profile[]; current: string | null }
