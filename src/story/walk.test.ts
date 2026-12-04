import { achievements } from './hiring.ts'
import { createEngine } from './engine.ts'
import { ROOMS } from './rooms/index.ts'
import type { GameState, Look, Profile } from './types.ts'

const engine = createEngine(ROOMS)

// The points table, typed out by hand.
const points = (s: GameState): number => {
  const p = s.profile
  return (
    (p.likable ? 3 : 0) +
    (s.cookiesWon ? 2 : 0) +
    (/^[a-i]/i.test(p.name) ? 1 : 0) +
    (p.gender === 'male' ? 1 : 0) +
    (p.ethnicity.toLowerCase() === 'white' ? 1 : 0)
  )
}

interface Walk {
  games: number
  states: number
  lines: Set<string>
  results: string[]
  drugs: boolean
}

function walk(look: Look): Walk {
  const out: Walk = {
    games: 0,
    states: 0,
    lines: new Set(),
    results: [],
    drugs: false,
  }
  const profiles: Profile[] = []
  for (const name of ['Ann', 'Zed']) {
    for (const gender of ['male', 'female', 'other'] as const) {
      for (const ethnicity of ['white', 'Asian']) {
        for (const likable of [true, false]) {
          profiles.push({ name, gender, ethnicity, likable, look })
        }
      }
    }
  }
  expect(profiles).toHaveLength(24)
  for (const profile of profiles) {
    out.games++
    const seen = new Map<string, GameState>()
    const edges = new Map<string, string[]>()
    const stack: GameState[] = []
    const visit = (s: GameState, lines: { text: string }[]) => {
      for (const l of lines) out.lines.add(l.text)
      const key = JSON.stringify(s)
      if (seen.has(key)) return key
      seen.set(key, s)
      stack.push(s)
      return key
    }
    const first = engine.start(profile)
    visit(first.state, first.lines)
    while (stack.length) {
      const s = stack.pop() as GameState
      const key = JSON.stringify(s)
      const list = engine.choices(s)
      const p = s.profile
      const who = `${p.name}, ${p.gender}, ${p.ethnicity}, ` +
        `${p.likable ? 'likable' : 'not likable'}, at ${s.room}`
      if (s.room === 'result') {
        expect(list, who).toHaveLength(0)
        expect(s.hired, who).toBe(!s.jailed && points(s) >= 6)
        if (!p.likable) expect(s.hired, who).toBe(false)
        const card = achievements(s).join('\n')
        if (s.jailed) expect(card, who).not.toMatch(/cookies combo/)
        if (s.hasSubstance) {
          expect(card, who).toContain('You found drugs!!!!!')
          out.drugs = true
        }
        out.results.push(`${s.hired}|${points(s)}|${s.jailed}`)
      } else {
        expect(list.length, `${who}: no choice`).toBeGreaterThan(0)
      }
      expect(s.money, who).toBeGreaterThanOrEqual(0)
      expect(s.money, who).toBeLessThanOrEqual(60)
      const to: string[] = []
      for (const c of list) {
        const step = engine.pick(s, c.id)
        to.push(visit(step.state, step.lines))
      }
      edges.set(key, to)
    }
    out.states += seen.size
    // Search backward from the result states: no state is a dead end.
    const back = new Set(
      [...seen].filter(([, s]) => s.room === 'result').map(([k]) => k),
    )
    for (let grew = true; grew; ) {
      grew = false
      for (const [k, to] of edges) {
        if (!back.has(k) && to.some((t) => back.has(t))) {
          back.add(k)
          grew = true
        }
      }
    }
    expect(back.size, `${profile.name}: dead end`).toBe(seen.size)
  }
  return out
}

describe('the full walk', () => {
  let one: Walk
  let six: Walk
  beforeAll(() => {
    one = walk(1)
    six = walk(6)
  })

  it('visits every state', () => {
    expect(one.states).toBeGreaterThan(24)
    expect(one.drugs).toBe(true)
  })

  it('gives the same results with Look 6 as with Look 1', () => {
    expect(six.states).toBe(one.states)
    expect(six.results).toEqual(one.results)
  })

  it('reaches both a win and a loss', () => {
    expect(one.results.some((r) => r.startsWith('true'))).toBe(true)
    expect(one.results.some((r) => r.startsWith('false'))).toBe(true)
  })

  it('keeps the lines that must survive', () => {
    const all = [...one.lines].join('\n')
    const parts = [
      'a Male',
      'Not Male',
      'Majority',
      'Minority',
      'Not likable',
      'good sir',
      "good ma'am",
      'Bye',
      'GG, NO RE',
      'you are alright',
      'funny name',
      'I like that name',
      'Chicken Dinner',
      'You Lose',
      'least to most favorite',
      'I lied',
      'stuck here',
      'would have done the same',
      'Lovato',
    ]
    for (const part of parts) expect(all, part).toContain(part)
    expect(all).not.toContain('Lavato')
  })
})
