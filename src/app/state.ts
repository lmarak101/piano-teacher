import * as E from '../core/index.js';
import * as C from '../content/index.js';
import type { Exercise, Matcher, Profile, Skill, SkillKind, SkillStates, Store } from '../core/index.js';

/* ---------------- saved data (browser storage on this device) ---------------- */
const KEY = 'pianoapp.v1';

function load(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Store | null;
    if (s && s.profiles) return s;
  } catch { /* first run or storage blocked */ }
  return { profiles: [], current: null };
}

export const store: Store = load();

export function save(): void {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage blocked */ }
}

export function prof(): Profile | null {
  return store.profiles.find(p => p.id === store.current) ?? null;
}
/** The active learner; only call where one must exist. */
export function me(): Profile {
  const p = prof();
  if (!p) throw new Error('No learner selected');
  return p;
}

export function cfgFor(p: Profile) { return E.masteryConfig(p.age); }
export function states(p: Profile): SkillStates { p.states = E.ensureStates(C.SKILLS, p.states); return p.states; }

/**
 * "Kid mode": ages 4-7 and anyone who cannot read yet.
 * Voice-led, picture-led, short words, key ideas restated in different sentences.
 */
export function isKid(p: Profile | null): boolean { return !!p && (p.age === '4-7' || p.reading === 'none'); }

export function ctxOf(p: Profile, kind: SkillKind): { last: string | null; same: number } {
  p.ctx = p.ctx || {};
  const c = p.ctx[kind] || { last: null, same: 0 };
  p.ctx[kind] = c;
  return c;
}
export function skillTitle(id: string): string { return C.skillById(id).title; }

/* ---------------- what is happening right now (not saved) ---------------- */
export interface Session {
  kind: SkillKind;
  total: number;
  n: number;
  results: { skillId: string; q: number }[];
  started: number;
  skillOnly: string | null;
  testOut: boolean;
  newly: string[];
  notes: string[];
  /** Skills whose hand set-up screen was already shown this session. */
  setupShown: Record<string, boolean>;
  /** Skills whose full instruction was already spoken this session. */
  spoken: Record<string, boolean>;
}

export interface RhythmRun {
  beatMs: number; total: number; offs: number[]; running: boolean;
  played: number[]; expected: number[]; used: boolean[]; tol: number; first?: number;
}

export interface Current {
  skill: Skill;
  ex: Exercise;
  mode: 'learn' | 'review' | 'support';
  misses: number;
  tries: number;
  hinted: boolean;
  done: boolean;
  demoing: boolean;
  demoShown?: boolean;
  retry?: boolean;
  matcher?: Matcher;
  r?: RhythmRun;
}

export interface LessonRun {
  skill: Skill;
  i: number;
  done: (() => void) | null;
  met: boolean[];
}

export const run: { sess: Session | null; cur: Current | null; lesson: LessonRun | null } = {
  sess: null, cur: null, lesson: null
};
