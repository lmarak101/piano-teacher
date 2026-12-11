import { armNudge } from './timers.js';
import { handPress } from './draw/guidehand.js';
import { $ } from './util.js';

/** Where played notes come from: a MIDI keyboard or the on-screen keys. */
type MidiState = 'off' | 'on' | 'none' | 'blocked' | 'unsupported';

export const Input: { handler: ((note: number, t: number) => void) | null; state: MidiState; name: string } = {
  handler: null, state: 'off', name: ''
};

/** A note was played. `t` is a high-resolution timestamp used for rhythm scoring. */
export function emit(note: number, t?: number): void {
  armNudge();
  handPress(note);
  if (Input.handler) Input.handler(note, t || performance.now());
}

export function updateChip(): void {
  const el = $('midichip');
  if (!el) return;
  const map: Record<MidiState, [string, string]> = {
    on: ['good', '🎹 ' + Input.name],
    none: ['bad', '🎹 No keyboard found. Tap to retry'],
    blocked: ['bad', '🎹 MIDI blocked. Tap to retry'],
    unsupported: ['bad', '🎹 MIDI not available here. Use the on-screen keys'],
    off: ['', '🎹 Tap to connect your keyboard']
  };
  const [cls, text] = map[Input.state] || map.off;
  el.className = 'chip-status ' + cls;
  el.textContent = text;
}

export function connectMIDI(): void {
  if (!navigator.requestMIDIAccess) { Input.state = 'unsupported'; updateChip(); return; }
  navigator.requestMIDIAccess({ sysex: false }).then(access => {
    const bind = (): void => {
      const names: string[] = [];
      access.inputs.forEach(input => {
        names.push(input.name || 'MIDI keyboard');
        input.onmidimessage = ev => {
          const d = ev.data;
          if (d && (d[0] & 0xf0) === 0x90 && d[2] > 0) {
            const ts = ev.timeStamp > 0 && Math.abs(ev.timeStamp - performance.now()) < 5000 ? ev.timeStamp : performance.now();
            emit(d[1], ts);
          }
        };
      });
      Input.name = names.join(', ');
      Input.state = names.length ? 'on' : 'none';
      updateChip();
    };
    access.onstatechange = bind;
    bind();
  }).catch(() => { Input.state = 'blocked'; updateChip(); });
}
