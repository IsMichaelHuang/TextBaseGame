import type { Cue } from '../story/types.ts'
export interface Effects {
  shake: boolean; flash: boolean; burst: 'coins' | 'confetti' | null
  overlay: 'bars' | 'gray' | null; pile: boolean
}

// With motion off, only the parts that tell the story stay.
export function effectsFor(cue: Cue, motionOn: boolean): Effects {
  const m = motionOn
  return {
    shake: m && (cue === 'hit' || cue === 'hurt' || cue === 'jail'),
    flash: m && cue === 'hit',
    burst: !m ? null : cue === 'coins' ? 'coins'
      : cue === 'hired' ? 'confetti' : null,
    overlay: cue === 'jail' ? 'bars' : cue === 'rejected' ? 'gray' : null,
    pile: cue === 'cookie',
  }
}

export function canFlash(now: number, last: number): boolean {
  return now - last >= 500
}
