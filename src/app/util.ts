/** Small DOM and string helpers. */

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(s: unknown): string { return String(s).replace(/[&<>"']/g, c => ESC[c]); }

export function pickRandom<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }

export function $(id: string): HTMLElement | null { return document.getElementById(id); }
export function $$(sel: string, root: ParentNode = document): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(sel));
}
