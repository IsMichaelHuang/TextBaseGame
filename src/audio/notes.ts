import type { Cue, Speaker } from '../story/types.ts'

/** One sound. Times are in seconds from the start of the cue. */
export interface Note {
  at: number
  len: number
  from: number // Hz, the pitch at the start
  to: number // Hz, the pitch at the end
  wave: 'square' | 'triangle' | 'sawtooth' | 'noise'
  vol: number // 0 to 1, before the master volume
}

const n = (
  at: number,
  len: number,
  from: number,
  to: number,
  wave: Note['wave'],
  vol: number,
): Note => ({ at, len, from, to, wave, vol })

/** One short beep for each speaker. */
export const VOICES: Record<Speaker, Note> = {
  narrator: n(0, 0.03, 300, 300, 'triangle', 0.5),
  player: n(0, 0.03, 440, 440, 'square', 0.35),
  taxcula: n(0, 0.045, 110, 100, 'square', 0.4),
  techlead: n(0, 0.035, 260, 260, 'triangle', 0.5),
  officer: n(0, 0.045, 90, 80, 'sawtooth', 0.35),
  demi: n(0, 0.03, 880, 900, 'square', 0.3),
  scout: n(0, 0.03, 760, 780, 'square', 0.3),
  manager: n(0, 0.04, 200, 190, 'triangle', 0.5),
}

/** A very short click, like a receipt printer. */
export const TICK: Note[] = [n(0, 0.012, 2400, 1800, 'square', 0.25)]

export const CUES: Record<Cue, Note[]> = {
  hit: [
    n(0, 0.08, 1200, 1200, 'noise', 0.5),
    n(0, 0.12, 400, 90, 'square', 0.45),
  ],
  hurt: [n(0, 0.35, 220, 70, 'triangle', 0.7)],
  coins: [
    n(0, 0.07, 988, 988, 'square', 0.3),
    n(0.07, 0.18, 1319, 1319, 'square', 0.3),
  ],
  cookie: [n(0, 0.06, 300, 900, 'triangle', 0.6)],
  jail: [
    n(0, 0.45, 300, 300, 'noise', 0.5),
    n(0, 0.5, 110, 80, 'square', 0.4),
    n(0.05, 0.5, 165, 120, 'triangle', 0.5),
  ],
  hired: [
    n(0, 0.12, 523, 523, 'square', 0.3),
    n(0.12, 0.12, 659, 659, 'square', 0.3),
    n(0.24, 0.12, 784, 784, 'square', 0.3),
    n(0.36, 0.2, 1047, 1047, 'square', 0.3),
    n(0.56, 0.4, 523, 523, 'square', 0.22),
    n(0.56, 0.4, 659, 659, 'square', 0.22),
    n(0.56, 0.4, 784, 784, 'square', 0.22),
    n(0.56, 0.4, 1047, 1047, 'triangle', 0.3),
  ],
  rejected: [
    n(0, 0.3, 392, 330, 'triangle', 0.6),
    n(0.3, 0.3, 349, 294, 'triangle', 0.6),
    n(0.6, 0.3, 311, 262, 'triangle', 0.6),
    n(0.9, 0.2, 262, 247, 'triangle', 0.6),
    // The last note wobbles as it falls.
    n(1.1, 0.12, 247, 225, 'triangle', 0.6),
    n(1.22, 0.12, 225, 250, 'triangle', 0.6),
    n(1.34, 0.12, 250, 215, 'triangle', 0.6),
    n(1.46, 0.3, 215, 190, 'triangle', 0.6),
  ],
}
