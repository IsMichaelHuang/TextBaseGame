import { createEngine, newGame } from '../engine.ts'
import type { Rooms } from '../engine.ts'
import type { GameState, Profile, Step } from '../types.ts'
import { COOKIES, scouts } from './scouts.ts'
import { crossroads } from './crossroads.ts'

const man: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const start = (money: number, boxes = 0, favorites = 0): GameState => ({
  ...newGame(man),
  room: 'scouts',
  money,
  cart: { boxes, favorites },
})
const buy = (state: GameState, ...ids: number[]): Step => {
  let step = { state, lines: [] } as Step
  for (const id of ids) step = scouts.pick(step.state, `cookie-${id}`)
  return step
}
const text = (step: Step) => step.lines.map((l) => l.text).join('\n')
const LIE = /I lied/

describe('scouts', () => {
  it('has the title and 11 cookies', () => {
    expect(scouts.title).toBe('Further West: Girl Scouts')
    expect(COOKIES).toHaveLength(11)
    expect(COOKIES[0]).toBe('Samoas')
    expect(COOKIES[10]).toBe('Caramel Chocolate Chip')
  })

  it('has 11 plain choices in the original order', () => {
    const list = scouts.choices(start(40))
    expect(list.map((c) => c.id)).toEqual(
      COOKIES.map((_, i) => `cookie-${i + 1}`),
    )
    expect(list.map((c) => c.label)).toEqual(COOKIES)
    for (const c of list) expect(c.label).not.toMatch(/favorite|popular/i)
  })

  it('tells the lie in one line before the list, and keeps the ask', () => {
    const { lines, state } = scouts.enter(start(40))
    expect(state.next).toBeNull()
    expect(lines.at(-1)?.text).toMatch(/least to most favorite/)
    expect(lines.some((l) => /8 total boxes/.test(l.text))).toBe(true)
    expect(lines.some((l) => l.speaker === 'scout')).toBe(true)
    for (const line of lines) {
      expect(line.text.length).toBeLessThanOrEqual(240)
    }
  })

  it('wins with $40 and 8 favorites and has $0 left', () => {
    const step = buy(start(40), 1, 2, 1, 2, 1, 2, 1, 2)
    expect(step.state.cookiesWon).toBe(true)
    expect(step.state.money).toBe(0)
    expect(step.state.next).toBe('interview')
    expect(step.lines.at(-1)).toMatchObject({
      speaker: 'scout',
      text: 'Thank you, come again.',
    })
    expect(text(step)).not.toMatch(LIE)
  })

  it('wins with $60 and 4 other boxes, with $0 left', () => {
    const step = buy(start(40, 4, 0), 1, 1, 1, 1, 2, 2, 2, 2)
    expect(step.state.cart).toEqual({ boxes: 12, favorites: 8 })
    expect(step.state.cookiesWon).toBe(true)
    expect(step.state.money).toBe(0)
  })

  it('stops at 8 favorites with $60 and keeps $20', () => {
    const step = buy(start(60), 1, 1, 1, 1, 1, 1, 1, 1)
    expect(step.state.cookiesWon).toBe(true)
    expect(step.state.money).toBe(20)
    expect(step.state.next).toBe('interview')
  })

  it('fails with 7 favorites, runs, and shows the lie', () => {
    const step = buy(start(35, 1, 0), 1, 1, 1, 1, 1, 1, 2)
    expect(step.state.cart).toEqual({ boxes: 8, favorites: 7 })
    expect(step.state.cookiesWon).toBe(false)
    expect(step.state.money).toBe(0)
    expect(step.state.next).toBe('interview')
    const lines = step.lines.map((l) => l.text)
    expect(lines.at(-2)).toMatch(/ran straight at them/)
    expect(lines.at(-1)).toMatch(LIE)
  })

  it('keeps the shop open after a middle purchase', () => {
    const step = buy(start(40), 3)
    expect(step.state.money).toBe(35)
    expect(step.state.cart).toEqual({ boxes: 1, favorites: 0 })
    expect(step.state.next).toBeNull()
  })

  it('names each cookie and gives the cookie cue', () => {
    COOKIES.forEach((name, i) => {
      const step = buy(start(40), i + 1)
      expect(step.lines[0].cue).toBe('cookie')
      expect(step.lines[0].text).toBe(`You bought a box of ${name}.`)
      expect(step.lines[0].speaker).toBe('narrator')
    })
  })

  it('keeps the purchase line first for cookie 11 with the last $5', () => {
    const step = buy(start(5, 7, 0), 11)
    expect(step.lines[0].cue).toBe('cookie')
    expect(step.lines[0].text).toContain('Caramel Chocolate Chip')
    expect(step.lines.length).toBeGreaterThan(1)
    expect(step.state.money).toBe(0)
  })

  it('never lets the money go below 0', () => {
    expect(buy(start(3), 3).state.money).toBe(0)
  })

  it('with $0 runs at once, skips the shop and the lie', () => {
    const { state, lines } = scouts.enter(start(0))
    expect(state.next).toBe('interview')
    expect(state.cookiesWon).toBe(false)
    expect(lines.at(-1)?.text).toMatch(/ran straight at them/)
    expect(text({ state, lines })).not.toMatch(LIE)
    expect(text({ state, lines })).not.toMatch(/least to most/)
  })

  it('works through the engine', () => {
    const engine = createEngine({ crossroads, scouts } as unknown as Rooms)
    const s = start(40)
    expect(() => engine.pick(s, 'cookie-12')).toThrow(/cookie-12/)
    expect(engine.pick(s, 'cookie-1').state.cart.favorites).toBe(1)
  })
})
