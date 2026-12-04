import { createEngine, newGame } from '../engine.ts'
import type { Rooms } from '../engine.ts'
import type { Profile } from '../types.ts'
import { crossroads } from './crossroads.ts'
import { taxcula } from './taxcula.ts'

const man: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const woman: Profile = { ...man, gender: 'female' }
const asianMan: Profile = { ...man, ethnicity: 'Asian' }
const ids = (p: Profile) =>
  taxcula.choices(newGame(p)).map((c) => c.id)
const go = (p: Profile, id: string) => taxcula.pick(newGame(p), id)

describe('taxcula', () => {
  it('has a title and meets the player in short texts', () => {
    expect(taxcula.title).toBe('North: Tax Collector')
    const { lines } = taxcula.enter(newGame(man))
    expect(lines.map((l) => l.speaker)).toEqual(['narrator', 'taxcula'])
    for (const line of lines) {
      expect(line.text.length).toBeLessThanOrEqual(240)
    }
  })

  it('offers the tweet to a white woman and an Asian man', () => {
    expect(ids(woman)).toEqual(['tweet', 'kick', 'talk'])
    expect(ids(asianMan)).toEqual(['tweet', 'kick', 'talk'])
  })

  it('hides the tweet from a white man', () => {
    expect(ids(man)).toEqual(['kick', 'talk'])
  })

  it('refuses the tweet for a white man in the engine', () => {
    const engine = createEngine({ crossroads, taxcula } as unknown as Rooms)
    const state = { ...newGame(man), room: 'taxcula' as const }
    expect(() => engine.pick(state, 'tweet')).toThrow(/tweet/)
    expect(engine.pick(state, 'kick').state.money).toBe(40)
  })

  it('pays $60 for the tweet, with the coins cue', () => {
    const step = go(woman, 'tweet')
    expect(step.state.money).toBe(60)
    expect(step.state.next).toBe('demi')
    expect(step.lines.filter((l) => l.cue === 'coins')).toHaveLength(1)
    expect(step.lines.at(-1)?.cue).toBe('coins')
  })

  it('pays $40 for the kick, with the hit and coins cues', () => {
    const step = go(man, 'kick')
    expect(step.state.money).toBe(40)
    expect(step.state.next).toBe('demi')
    const kick = step.lines.filter((l) => l.cue === 'hit')
    expect(kick).toHaveLength(1)
    expect(kick[0].poses).toEqual({ player: 'kick', other: 'hit' })
    expect(step.lines.at(-1)?.cue).toBe('coins')
    expect(step.lines.some((l) => l.speaker === 'taxcula')).toBe(true)
  })

  it('pays $0 for the talk, with no coins cue', () => {
    const step = go(man, 'talk')
    expect(step.state.money).toBe(0)
    expect(step.state.next).toBe('demi')
    expect(step.lines.some((l) => l.cue === 'coins')).toBe(false)
    expect(step.lines.some((l) => l.speaker === 'taxcula')).toBe(true)
  })

  it('adds to the money the player has', () => {
    const state = { ...newGame(man), money: 5 }
    expect(taxcula.pick(state, 'kick').state.money).toBe(45)
  })

  it('keeps every line short', () => {
    for (const id of ['tweet', 'kick', 'talk']) {
      for (const line of go(woman, id).lines) {
        expect(line.text.length).toBeLessThanOrEqual(240)
      }
    }
  })
})
