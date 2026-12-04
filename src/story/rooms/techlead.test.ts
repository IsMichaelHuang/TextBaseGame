import { newGame } from '../engine.ts'
import type { GameState, Profile, Step } from '../types.ts'
import { techlead } from './techlead.ts'

const fight = (ids: string[]): Step => {
  const profile: Profile = {
    name: 'Ann',
    gender: 'male',
    ethnicity: 'white',
    likable: true,
    look: 1,
  }
  let step: Step = { state: newGame(profile), lines: [] }
  for (const id of ids) step = techlead.pick(step.state, id)
  return step
}
const start = (): GameState => fight([]).state

describe('techlead', () => {
  it('has a title and four attacks with their damage', () => {
    expect(techlead.title).toBe('East: Two Homeless Men')
    const choices = techlead.choices(start())
    expect(choices.map((c) => c.id)).toEqual([
      'algopro',
      'crypto',
      'ape',
      'confused',
    ])
    expect(choices[0].label).toContain('(-1)')
    expect(choices[1].label).toContain('(-2)')
    expect(choices[2].label).toContain('(Does nothing)')
    expect(choices[3].label).toBe('(Stand there, confused)')
  })

  it('opens in short texts and names TechLead', () => {
    const { lines } = techlead.enter(start())
    expect(lines.some((l) => l.speaker === 'techlead')).toBe(true)
    expect(lines.map((l) => l.text).join(' ')).toContain('Patrick Shyu')
    for (const line of lines) {
      expect(line.text.length).toBeLessThanOrEqual(240)
    }
  })

  it('wins with crypto twice and takes the substance', () => {
    const one = fight(['crypto'])
    expect(one.state.fight).toEqual({ player: 2, techLead: 1 })
    expect(one.state.next).toBeNull()
    const step = fight(['crypto', 'crypto'])
    expect(step.state.fight).toEqual({ player: 2, techLead: 0 })
    expect(step.state.hasSubstance).toBe(true)
    expect(step.state.next).toBe('demi')
  })

  it('loses with ape three times and no substance', () => {
    const step = fight(['ape', 'ape', 'ape'])
    expect(step.state.fight).toEqual({ player: 0, techLead: 3 })
    expect(step.state.hasSubstance).toBe(false)
    expect(step.state.next).toBe('demi')
  })

  it('ends the fight at 0 health with confused three times', () => {
    const two = fight(['confused', 'confused'])
    expect(two.state.next).toBeNull()
    const step = fight(['confused', 'confused', 'confused'])
    expect(step.state.fight).toEqual({ player: 0, techLead: 3 })
    expect(step.state.hasSubstance).toBe(false)
    expect(step.state.next).toBe('demi')
  })

  it('lets TechLead attack after the first two algopro hits', () => {
    const steps = [fight(['algopro']), fight(['algopro', 'algopro'])]
    expect(steps[0].state.fight).toEqual({ player: 2, techLead: 2 })
    expect(steps[1].state.fight).toEqual({ player: 1, techLead: 1 })
    const win = fight(['algopro', 'algopro', 'algopro'])
    expect(win.state.fight).toEqual({ player: 1, techLead: 0 })
    expect(win.state.hasSubstance).toBe(true)
  })

  it('puts the cues on the lines of the events', () => {
    const { lines } = fight(['algopro'])
    expect(lines.map((l) => l.cue)).toEqual(['hit', 'hurt'])
    expect(lines[0].poses).toEqual({ other: 'hit' })
    expect(lines[1].poses).toEqual({ player: 'hurt' })
  })

  it('has no hit when the player does nothing', () => {
    const { lines } = fight(['ape'])
    expect(lines.map((l) => l.cue)).toEqual([undefined, 'hurt'])
  })

  it('hurts the player without a counter when confused', () => {
    const { lines, state } = fight(['confused'])
    expect(state.fight).toEqual({ player: 2, techLead: 3 })
    expect(lines.map((l) => l.cue)).toEqual(['hurt'])
    expect(lines[0].poses).toEqual({ player: 'hurt' })
  })

  it('ends a won fight with the hit, then the story of the needle', () => {
    const { lines } = fight(['crypto', 'crypto'])
    expect(lines[0].cue).toBe('hit')
    expect(lines.some((l) => l.cue === 'hurt')).toBe(false)
    expect(lines.map((l) => l.text).join(' ')).toContain('needle')
  })

  it('never lets a line pass 240 characters', () => {
    const runs = [['algopro'], ['ape', 'ape', 'ape'], ['crypto', 'crypto']]
    for (const ids of runs) {
      for (const line of fight(ids).lines) {
        expect(line.text.length).toBeLessThanOrEqual(240)
      }
    }
  })

  it('throws on an unknown attack', () => {
    expect(() => techlead.pick(start(), 'nap')).toThrow()
  })
})
