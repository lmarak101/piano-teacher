import type { Exercise, Rng, Skill, SkillKind, Stage } from '../core/index.js';
import { foundationsTheory } from './foundations-theory.js';
import { foundationsPlay } from './foundations-play.js';
import { beatSkills } from './beat.js';
import { beginnerSkills } from './beginner.js';

export { COLORS, FINGER_NAMES, HAND_COLORS, WHITE } from './helpers.js';

export const STAGES: Stage[] = ['Foundations', 'Beginner'];

/**
 * Every skill in teaching order (prerequisites always come first).
 * All lessons are `reviewed: false` until a piano teacher has checked them.
 */
export const SKILLS: Skill[] = [
  ...foundationsTheory.slice(0, 4),   // th1-th4
  ...foundationsPlay,                  // f1-f4
  ...beatSkills,                       // th5, f5, th6, f6
  ...beginnerSkills                    // th7, b1-b5
];

export function skillById(id: string): Skill {
  const s = SKILLS.find(x => x.id === id);
  if (!s) throw new Error('Unknown skill ' + id);
  return s;
}

export function ofKind(kind: SkillKind): Skill[] { return SKILLS.filter(s => s.kind === kind); }

/** Builds one exercise for a skill at a difficulty level. */
export function makeExercise(skill: Skill, level: number, r: Rng = Math.random): Exercise {
  const ex = skill.gen(level, r);
  ex.skillId = skill.id;
  ex.level = level;
  ex.kind = skill.kind;
  return ex;
}
