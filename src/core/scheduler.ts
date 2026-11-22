import type { Pick, PickContext, Skill, SkillStates, Stage } from './types.js';

/** Skills not yet mastered whose prerequisites all are. */
export function available(skills: Skill[], states: SkillStates): Skill[] {
  return skills.filter(s => !states[s.id].mastered && s.prereqs.every(p => states[p].mastered));
}

/**
 * Decide what to practise next:
 * 1. stuck (5 failures in a row): step back to the weakest prerequisite
 * 2. every 4th activity: spaced review of an older skill
 * 3. everything mastered: review the oldest
 * 4. otherwise continue the current skill, rotating after 3 in a row for variety
 */
export function pickNext(skills: Skill[], states: SkillStates, ctx: PickContext): Pick | null {
  const avail = available(skills, states);
  const ids = new Set(skills.map(s => s.id));
  const cur = avail.find(s => s.id === ctx.lastSkillId);

  const pre = cur ? cur.prereqs.filter(id => ids.has(id)) : [];
  if (cur && states[cur.id].failStreak >= 5 && pre.length) {
    const weakest = pre.slice().sort((a, b) => states[a].score - states[b].score)[0];
    return { skillId: weakest, mode: 'review', reason: 'step-back', from: cur.id };
  }
  if (ctx.counter > 0 && ctx.counter % 4 === 0) {
    const due = skills
      .filter(s => states[s.id].mastered && ctx.counter - states[s.id].lastSeen >= 8)
      .sort((a, b) => states[a.id].lastSeen - states[b.id].lastSeen)[0];
    if (due) return { skillId: due.id, mode: 'review', reason: 'spaced' };
  }
  if (!avail.length) {
    const oldest = skills.slice().sort((a, b) => states[a.id].lastSeen - states[b.id].lastSeen)[0];
    return oldest ? { skillId: oldest.id, mode: 'review', reason: 'all-done' } : null;
  }
  let pick = cur || avail[0];
  if (cur && ctx.sameCount >= 3 && avail.length > 1) pick = avail.find(s => s.id !== cur.id) as Skill;
  return { skillId: pick.id, mode: states[pick.id].failStreak >= 3 ? 'support' : 'learn', reason: 'next' };
}

export function stageDone(skills: Skill[], states: SkillStates, stage: Stage): boolean {
  return skills.filter(s => s.stage === stage).every(s => states[s.id].mastered);
}
