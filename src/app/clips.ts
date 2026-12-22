import { buildClipIndex, clipKey } from '../core/index.js';
import type { ClipEntry } from '../core/index.js';

/** Recorded voice clips (public/clips). Lines without a clip are spoken by the browser voice instead. */
let index: Map<string, string> | null = null;
let loading = false;
let current: HTMLAudioElement | null = null;

/** Loads the clip list once. Call at start-up so clips are ready before the first lesson. */
export function loadClips(): void {
  if (index || loading) return;
  loading = true;
  fetch('clips/manifest.json')
    .then(r => (r.ok ? r.json() : []))
    .then((e: ClipEntry[]) => { index = buildClipIndex(Array.isArray(e) ? e : []); })
    .catch(() => { index = new Map(); })
    .then(() => { loading = false; });
}

export function stopClips(): void {
  if (!current) return;
  try { current.pause(); } catch { /* ignore */ }
  current = null;
}

/**
 * Plays the recorded clip for this text, if there is one.
 * Returns true when a clip was started (so the browser voice should stay quiet).
 * `onFail` runs if the browser refuses to play it, so the line can still be spoken.
 */
export function playClip(text: string, onFail?: () => void): boolean {
  stopClips();
  if (!index) return false;
  const file = index.get(clipKey(text));
  if (!file) return false;
  try {
    const a = new Audio('clips/' + file);
    a.preload = 'auto';
    current = a;
    a.addEventListener('error', () => { if (current === a) { current = null; if (onFail) onFail(); } });
    void a.play().catch(() => { if (current === a) { current = null; if (onFail) onFail(); } });
    return true;
  } catch { return false; }
}

/**
 * Plays several clips one after another (a cue followed by key words, say).
 * Returns false without playing anything unless every piece has a clip, so the caller can fall back to the browser voice.
 */
export function playClips(texts: string[], onFail?: () => void): boolean {
  stopClips();
  if (!index || !texts.length) return false;
  const files = texts.map(t => index!.get(clipKey(t)));
  if (files.some(f => !f)) return false;
  let i = 0;
  const next = (): void => {
    if (i >= files.length) { current = null; return; }
    try {
      const a = new Audio('clips/' + files[i++]);
      current = a;
      a.addEventListener('ended', () => { if (current === a) next(); });
      a.addEventListener('error', () => { if (current === a) { current = null; if (onFail) onFail(); } });
      void a.play().catch(() => { if (current === a) { current = null; if (onFail) onFail(); } });
    } catch { current = null; if (onFail) onFail(); }
  };
  next();
  return true;
}
