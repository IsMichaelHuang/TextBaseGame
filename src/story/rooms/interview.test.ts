import { newGame } from '../engine.ts'
import type { GameState, Profile } from '../types.ts'
import { interview } from './interview.ts'

const base: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const enter = (
  over: Partial<Profile> = {},
  cookiesWon = false,
  jailed = false,
) => {
  const state: GameState = {
    ...newGame({ ...base, ...over }),
    room: 'interview',
    cookiesWon,
    jailed,
  }
  return interview.enter(state)
}
const text = (step: ReturnType<typeof enter>) =>
  step.lines.map((l) => l.text).join('\n')

describe('interview', () => {
  it('has the title and no choices', () => {
    expect(interview.title).toBe('Final Destination')
    expect(interview.choices(newGame(base))).toEqual([])
    expect(() => interview.pick(newGame(base), 'x')).toThrow()
  })

  it('reacts to the name, with the case ignored (bug 11)', () => {
    for (const name of ['Jo', 'jo']) {
      expect(text(enter({ name }))).toMatch(/funny name/)
      expect(text(enter({ name }))).not.toMatch(/I like that name/)
    }
    for (const name of ['Ann', 'ann']) {
      expect(text(enter({ name }))).toMatch(/I like that name/)
      expect(text(enter({ name }))).not.toMatch(/funny name/)
    }
  })

  it('says the name in the reaction', () => {
    expect(text(enter({ name: 'Zed' }))).toContain('Zed')
  })

  it('praises the first nine letters and no other (bug 11)', () => {
    for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      const praised = /I like that name/.test(text(enter({ name: c })))
      expect(praised, c).toBe(c <= 'I')
    }
  })

  it('has one opening for each cookie result', () => {
    expect(text(enter({}, false))).toMatch(/stuck here/)
    expect(text(enter({}, false))).not.toMatch(/would have done/)
    expect(text(enter({}, true))).toMatch(/would have done the same/)
    expect(text(enter({}, true))).not.toMatch(/stuck here/)
  })

  it('has the manager speak and the narrator tell the rest', () => {
    const lines = enter().lines
    expect(lines.some((l) => l.speaker === 'manager')).toBe(true)
    expect(lines[0]?.speaker).toBe('narrator')
    expect(text(enter())).not.toMatch(/McEmployer/)
  })

  it('hires at 6 points and rejects at 5', () => {
    // Likable 3 + cookies 2 + cool name 1 = 6.
    const six = { gender: 'female', ethnicity: 'x' } as const
    const hire = enter(six, true)
    expect(hire.state.hired).toBe(true)
    expect(hire.state.next).toBe('result')
    // Likable 3 + cool name 1 + male 1 = 5.
    const five = { ethnicity: 'x' }
    const no = enter(five, false)
    expect(no.state.hired).toBe(false)
    expect(no.state.next).toBe('result')
  })

  it('ends with the decision cue and poses', () => {
    const hire = enter({}, true).lines.at(-1)
    expect(hire?.cue).toBe('hired')
    expect(hire?.poses).toEqual({ player: 'cheer', other: 'nod' })
    const no = enter({ likable: false }).lines.at(-1)
    expect(no?.cue).toBe('rejected')
    expect(no?.poses).toEqual({ player: 'sad', other: 'shake' })
  })

  it('keeps every line to 240 characters or less', () => {
    for (const l of enter().lines) expect(l.text.length).toBeLessThan(241)
  })
})
