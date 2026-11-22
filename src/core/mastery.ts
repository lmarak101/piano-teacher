import type { Age, MasteryConfig, Reading, Skill, SkillKind, SkillState, SkillStates } from './types.js';

export function masteryConfig(age: Age): MasteryConfig {
  return { minAttempts: age === '4-7' ? 3 : 4, threshold: 0.8 };
}

export function newSkillState(): SkillState {
  return { score: 0, attempts: 0, wins: 0, failStreak: 0, mastered: false, lastSeen: -1, history: [] };
}

export function ensureStates(skills: Skill[], states: SkillStates): SkillStates {
  skills.forEach(s => { if (!states[s.id]) states[s.id] = newSkillState(); });
  return states;
}

/** Returns a new state after one attempt of the given quality (0 to 1). */
export function updateSkill(st: SkillState, quality: number, counter: number, cfg: MasteryConfig): SkillState {
  const s: SkillState = JSON.parse(JSON.stringify(st));
  s.score = s.attempts === 0 ? quality : 0.65 * s.score + 0.35 * quality;
  s.attempts++;
  if (quality >= 0.7) s.wins++;
  s.lastSeen = counter;
  s.failStreak = quality < 0.5 ? s.failStreak + 1 : 0;
  s.history = (s.history || []).concat([Math.round(quality * 100) / 100]).slice(-10);
  if (!s.mastered && s.attempts >= cfg.minAttempts && s.score >= cfg.threshold) { s.mastered = true; s.masteredAt = counter; }
  else if (s.mastered && s.score < 0.6) { s.mastered = false; }
  return s;
}

/** Difficulty rises with wins and drops after repeated failures. */
export function levelFor(st: SkillState, maxLevel: number): number {
  let lvl = Math.min(maxLevel, Math.floor(st.wins / 2));
  if (st.failStreak >= 2) lvl = Math.max(0, lvl - 1);
  return lvl;
}

export function stars(q: number): number { return q >= 0.9 ? 3 : (q >= 0.6 ? 2 : 1); }

export function quizQuality(tries: number): number { return tries === 0 ? 1 : (tries === 1 ? 0.55 : 0); }

export function sessionLength(age: Age, kind: SkillKind): number {
  if (kind === 'theory') return age === '4-7' ? 4 : 6;
  return age === '4-7' ? 5 : (age === '8-12' ? 8 : 10);
}

export function defaultReading(age: Age): Reading { return age === '4-7' ? 'none' : (age === '8-12' ? 'some' : 'fluent'); }
