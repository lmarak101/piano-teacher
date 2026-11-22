import { isKid, prof } from './state.js';

let timers: number[] = [];
let nudgeText: string | null = null;
let nudgeCount = 0;
let nudgeTimer: number | null = null;

/** setTimeout that is cancelled together with everything else when the screen changes. */
export function later(fn: () => void, ms: number): number {
  const t = window.setTimeout(fn, Math.max(0, ms));
  timers.push(t);
  return t;
}

export function clearTimers(): void {
  timers.forEach(t => clearTimeout(t));
  timers = [];
  stopNudge();
}

/**
 * If a child does nothing for a while, the bear wiggles and the repeat button flashes.
 * It never speaks by itself, so instructions do not loop.
 */
export function armNudge(text?: string | null): void {
  if (nudgeTimer !== null) { clearTimeout(nudgeTimer); nudgeTimer = null; }
  if (text !== undefined) { nudgeText = text; nudgeCount = 0; }
  const p = prof();
  if (!nudgeText || !p || !isKid(p) || !p.voice || nudgeCount >= 1) return;
  nudgeTimer = window.setTimeout(() => {
    nudgeCount++;
    const m = document.querySelector('.mascot');
    if (m) { m.classList.add('wiggle'); setTimeout(() => m.classList.remove('wiggle'), 1200); }
    const r = document.querySelector('.replay');
    if (r) { r.classList.add('attn'); setTimeout(() => r.classList.remove('attn'), 3000); }
  }, 12000);
}

export function stopNudge(): void {
  if (nudgeTimer !== null) clearTimeout(nudgeTimer);
  nudgeTimer = null;
  nudgeText = null;
}
