import type { SoundSpec } from '../core/index.js';
import { lightKey } from './draw/keyboard.js';
import { later } from './timers.js';

/** Sound made with the browser's Web Audio (no sound files needed). */
let ctx: AudioContext | null = null;

export function audio(): AudioContext | null {
  if (!ctx) {
    try {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctor();
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') { try { void ctx.resume(); } catch { /* ignore */ } }
  return ctx;
}

/** A soft piano-like note. `when` is on the audio clock (seconds). */
export function tone(note: number, dur = 0.5, when?: number, vol = 0.25): void {
  const a = audio();
  if (!a) return;
  try {
    const t0 = when || a.currentTime;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'triangle';
    o.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  } catch { /* ignore */ }
}

/** A metronome tick (higher on the first beat of a bar). */
export function click(accent: boolean, when: number): void {
  const a = audio();
  if (!a) return;
  try {
    const o = a.createOscillator();
    const g = a.createGain();
    o.frequency.value = accent ? 1500 : 1000;
    g.gain.setValueAtTime(0.3, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.05);
    o.connect(g); g.connect(a.destination);
    o.start(when); o.stop(when + 0.07);
  } catch { /* ignore */ }
}

function pulseCircle(label?: string): void {
  const c = document.getElementById('circ');
  if (!c) return;
  if (label != null) c.textContent = label;
  c.classList.add('pulse');
  setTimeout(() => c.classList.remove('pulse'), 90);
}

function setOutline(k: number): void {
  document.querySelectorAll<HTMLElement>('.pattern div').forEach((el, j) => { el.style.outline = j === k ? '3px solid #ffd93d' : 'none'; });
}

/**
 * Play a described sound and show it: keys light up, the beat circle pulses,
 * pattern blocks are outlined. Returns how long it lasts (ms).
 */
export function playSpec(spec: SoundSpec | undefined): number {
  const a = audio();
  if (!a || !spec) return 0;
  const t0 = a.currentTime + 0.05;
  let ms = 0;

  if ('notes' in spec) {
    const gap = spec.notes.length > 12 ? 0.32 : (spec.notes.length === 1 ? 0.6 : 0.45);
    spec.notes.forEach((n, k) => {
      tone(n, 0.5, t0 + k * gap);
      later(() => { const kb = document.querySelector<HTMLElement>('.kbwrap'); if (kb) lightKey(kb, n, 'k-target', gap * 1000 - 40); }, 50 + k * gap * 1000);
    });
    ms = spec.notes.length * gap * 1000;
  } else if ('clicks' in spec && typeof spec.clicks === 'object') {
    const c = spec.clicks;
    const bm = 60 / c.bpm;
    for (let i = 0; i < c.count; i++) {
      click(i % 4 === 0, t0 + i * bm);
      later(() => pulseCircle(String(i % 4 + 1)), 50 + i * bm * 1000);
    }
    ms = c.count * bm * 1000;
    if (c.then) {
      const bm2 = 60 / c.then.bpm;
      const off = c.count * bm + 0.4;
      for (let i = 0; i < c.then.count; i++) {
        click(i % 4 === 0, t0 + off + i * bm2);
        later(() => pulseCircle(String(i % 4 + 1)), 50 + (off + i * bm2) * 1000);
      }
      ms = (off + c.then.count * bm2) * 1000;
    }
  } else if ('pattern' in spec) {
    const beat = 60 / spec.bpm;
    const sum = spec.pattern.reduce((x, y) => x + y, 0);
    let pos = 0;
    if (spec.clicks) for (let i = 0; i < sum; i++) click(i % 4 === 0, t0 + i * beat);
    spec.pattern.forEach((d, k) => {
      tone(spec.note || 72, d * beat * 0.92, t0 + pos * beat, 0.25);
      const at = pos;
      later(() => setOutline(k), 50 + at * beat * 1000);
      pos += d;
    });
    later(() => setOutline(-1), 50 + sum * beat * 1000);
    ms = sum * beat * 1000;
  }
  return ms;
}
