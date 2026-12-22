/** Recorded voice clips: matching spoken text to a clip file. No browser code here, so it can be tested in Node. */

export interface ClipEntry {
  /** File name inside public/clips, e.g. "praise_1.mp3". */
  file: string;
  /** The text the clip says. */
  text: string;
  /** Other app texts that the same clip can speak (for example digits written as numbers). */
  alt?: string[];
}

/**
 * Key used to match a line the app wants to speak with a clip: lower case, asterisks and
 * punctuation removed, spaces collapsed. "Find *C*! The C key" and "Find C! The C key" match.
 */
export function clipKey(text: string): string {
  return String(text).toLowerCase().replace(/\*/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Maps clip keys to file names. */
export function buildClipIndex(entries: ClipEntry[]): Map<string, string> {
  const m = new Map<string, string>();
  entries.forEach(e => [e.text].concat(e.alt || []).forEach(t => { const k = clipKey(t); if (k) m.set(k, e.file); }));
  return m;
}
