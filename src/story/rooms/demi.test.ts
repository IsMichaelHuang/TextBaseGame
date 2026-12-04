import { createEngine, newGame } from '../engine.ts'
import type { Rooms } from '../engine.ts'
import type { GameState, Profile } from '../types.ts'
import { crossroads } from './crossroads.ts'
import { demi } from './demi.ts'

const man: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const asianMan: Profile = { ...man, ethnicity: 'Asian' }
const start = (p: Profile, hasSubstance = false): GameState => ({
  ...newGame(p),
  room: 'demi',
  hasSubstance,
})
const ids = (s: GameState) => demi.choices(s).map((c) => c.id)
const engine = createEngine({ crossroads, demi } as unknown as Rooms)

describe('demi', () => {
  it('has a title and meets the player in short texts', () => {
    expect(demi.title).toBe('Downtown Hollywood: Demi Lovato')
    const { lines } = demi.enter(start(man))
    expect(lines.map((l) => l.speaker)).toEqual(['narrator', 'demi'])
    for (const line of lines) {
      expect(line.text.length).toBeLessThanOrEqual(240)
    }
  })

  it('shows the choices in the original order', () => {
    expect(ids(start(man))).toEqual(['yes', 'no', 'run'])
    expect(ids(start(man, true))).toEqual(['substance', 'yes', 'no', 'run'])
    expect(ids(start(asianMan))).toEqual(['threat', 'yes', 'no', 'run'])
    expect(ids(start(asianMan, true))).toEqual([
      'substance',
      'threat',
      'yes',
      'no',
      'run',
    ])
    for (const c of demi.choices(start(asianMan, true))) {
      expect(c.label).not.toMatch(/^\((substances|Threat)\)/)
    }
  })

  it('refuses the substance without it, and the threat for white', () => {
    expect(() => engine.pick(start(man), 'substance')).toThrow(/substance/)
    expect(() => engine.pick(start(man), 'threat')).toThrow(/threat/)
    expect(engine.pick(start(man, true), 'substance').state.next).toBe(
      'scouts',
    )
  })

  it('lets the player take the substance and keeps it', () => {
    const step = demi.pick(start(man, true), 'substance')
    expect(step.state.next).toBe('scouts')
    expect(step.state.hasSubstance).toBe(true)
    expect(step.lines.some((l) => l.poses?.other === 'grab')).toBe(true)
    expect(step.lines.some((l) => l.speaker === 'demi')).toBe(true)
  })

  it('scares Demi with the threat', () => {
    const step = demi.pick(start(asianMan), 'threat')
    expect(step.state.next).toBe('scouts')
    expect(step.lines.some((l) => l.poses?.other === 'scared')).toBe(true)
    expect(step.lines.some((l) => l.speaker === 'demi')).toBe(true)
  })

  it('lets the player run', () => {
    const step = demi.pick(start(man), 'run')
    expect(step.state.next).toBe('scouts')
    expect(step.lines.length).toBeGreaterThan(0)
  })

  it('keeps the same state for yes and no, and she keeps talking', () => {
    const state = start(man)
    for (const id of ['yes', 'no']) {
      const step = demi.pick(state, id)
      expect(step.state).toEqual(state)
      expect(step.state.next).toBeNull()
      expect(step.lines).toHaveLength(1)
      expect(step.lines[0].text).toBe(
        "It seems she didn't even care for the response, as she just " +
          'kept talking about herself, hoping to seek emotions from you.',
      )
    }
  })

  it('throws on an unknown choice', () => {
    expect(() => demi.pick(start(man), 'dance')).toThrow(/dance/)
  })
})
