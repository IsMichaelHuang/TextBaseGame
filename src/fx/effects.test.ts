import { describe, expect, it } from 'vitest'
import { canFlash, effectsFor } from './effects'
import type { Cue } from '../story/types.ts'

const CUES: Cue[] = ['hit', 'hurt', 'coins', 'cookie', 'jail', 'hired',
  'rejected']
const none = { shake: false, flash: false, burst: null, overlay: null,
  pile: false }

describe('effectsFor with motion on', () => {
  it('follows the rule table', () => {
    expect(effectsFor('hit', true)).toEqual({ ...none, shake: true,
      flash: true })
    expect(effectsFor('hurt', true)).toEqual({ ...none, shake: true })
    expect(effectsFor('coins', true)).toEqual({ ...none, burst: 'coins' })
    expect(effectsFor('cookie', true)).toEqual({ ...none, pile: true })
    expect(effectsFor('jail', true)).toEqual({ ...none, shake: true,
      overlay: 'bars' })
    expect(effectsFor('hired', true)).toEqual({ ...none,
      burst: 'confetti' })
    expect(effectsFor('rejected', true)).toEqual({ ...none,
      overlay: 'gray' })
  })
})

describe('effectsFor with motion off', () => {
  it('gives no shake, flash or burst for any cue', () => {
    for (const cue of CUES) {
      const e = effectsFor(cue, false)
      expect(e.shake).toBe(false)
      expect(e.flash).toBe(false)
      expect(e.burst).toBeNull()
    }
  })
  it('keeps the bars, the gray scene and the pile', () => {
    expect(effectsFor('jail', false).overlay).toBe('bars')
    expect(effectsFor('rejected', false).overlay).toBe('gray')
    expect(effectsFor('cookie', false).pile).toBe(true)
  })
})

describe('canFlash', () => {
  it('allows the first flash', () => {
    expect(canFlash(0, -Infinity)).toBe(true)
  })
  it('needs 400 ms between flashes', () => {
    expect(canFlash(1399, 1000)).toBe(false)
    expect(canFlash(1400, 1000)).toBe(true)
  })
})
