import { newGame } from '../engine.ts'
import type { Profile } from '../types.ts'
import { crossroads } from './crossroads.ts'

const base: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const other: Profile = {
  ...base,
  gender: 'female',
  ethnicity: 'Latina',
  likable: false,
}
const recap = (p: Profile) =>
  crossroads.enter(newGame(p)).lines.map((l) => l.text).join(' ')

describe('crossroads', () => {
  it('has a title', () => {
    expect(crossroads.title).toBe('The Heart of Hollywood')
  })

  it('recaps a Majority profile', () => {
    const text = recap(base)
    expect(text).toContain('You are known as Ann.')
    expect(text).toContain('a Male')
    expect(text).toContain('Majority')
    expect(text).toContain('likable.')
    expect(text).not.toContain('Not likable')
  })

  it('recaps a Minority profile', () => {
    const text = recap(other)
    expect(text).toContain('Not Male')
    expect(text).toContain('Minority')
    expect(text).toContain('Not likable')
  })

  it('speaks as the narrator in short texts', () => {
    const { lines } = crossroads.enter(newGame(base))
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) {
      expect(line.speaker).toBe('narrator')
      expect(line.text.length).toBeLessThanOrEqual(240)
    }
  })

  it('offers four streets with the direction first', () => {
    const choices = crossroads.choices(newGame(base))
    expect(choices.map((c) => c.id)).toEqual([
      'north',
      'east',
      'south',
      'west',
    ])
    expect(choices.map((c) => c.label.split(':')[0])).toEqual([
      'North',
      'East',
      'South',
      'West',
    ])
  })

  it('sets next and prints no lines on a pick', () => {
    const state = newGame(base)
    const rooms = ['taxcula', 'techlead', 'officer', 'demi']
    ;['north', 'east', 'south', 'west'].forEach((id, i) => {
      const step = crossroads.pick(state, id)
      expect(step.lines).toEqual([])
      expect(step.state.next).toBe(rooms[i])
    })
  })
})
