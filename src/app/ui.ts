import { isKid, prof } from './state.js';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app element');
const app: HTMLElement = root;

/** Replace the whole screen. Kid mode switches on bigger text and buttons. */
export function show(html: string): void {
  app.innerHTML = html;
  window.scrollTo(0, 0);
  document.body.className = isKid(prof()) ? 'kid' : '';
}

/** A row of tappable choices used in set-up screens. */
export function chips(name: string, opts: [string, string][], cur: string): string {
  return '<div class="chips">' + opts.map(o =>
    '<span class="chip' + (cur === o[0] ? ' on' : '') + '" data-a="ob" data-k="' + name + '" data-v="' + o[0] + '">' + o[1] + '</span>').join('') + '</div>';
}

export function closeModal(): void { document.getElementById('modal')?.remove(); }

export function modal(html: string): void {
  closeModal();
  const d = document.createElement('div');
  d.className = 'modal';
  d.id = 'modal';
  d.innerHTML = '<div>' + html + '</div>';
  document.body.appendChild(d);
}
