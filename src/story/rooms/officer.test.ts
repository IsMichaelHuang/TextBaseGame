import { newGame } from '../engine.ts'
import type { GameState, Profile, Step } from '../types.ts'
import { officer } from './officer.ts'
import { QUIZ } from './quiz.ts'

const make = (ethnicity: string, gender: Profile['gender']): Profile => ({
  name: 'Ann',
  gender,
  ethnicity,
  likable: true,
  look: 1,
})
const play = (ids: string[], ethnicity = 'asian'): Step => {
  let step = officer.enter(newGame(make(ethnicity, 'male')))
  for (const id of ids) step = officer.pick(step.state, id)
  return step
}
const text = (step: Step): string => step.lines.map((l) => l.text).join('|')
const start = (): GameState => play([]).state

describe('officer', () => {
  it('has the South title (bug 10)', () => {
    expect(officer.title).toBe('South: The Busy Streets of Hollywood')
  })

  it('lets a white man pass with "good sir" and no quiz', () => {
    const step = officer.enter(newGame(make('White', 'male')))
    expect(text(step)).toContain('good sir')
    expect(step.lines.some((l) => l.speaker === 'player')).toBe(true)
    expect(step.state.next).toBe('demi')
    expect(step.state.jailed).toBe(false)
  })

  it.each(['female', 'other'] as const)(
    'lets a white player with gender %s pass with "good ma\'am"',
    (gender) => {
      const step = officer.enter(newGame(make('white', gender)))
      expect(text(step)).toContain("good ma'am")
      expect(step.state.next).toBe('demi')
    },
  )

  it('stops anyone else and asks the first question', () => {
    const step = officer.enter(newGame(make('black', 'male')))
    expect(step.state.next).toBeNull()
    expect(text(step)).toContain('ADX Florence')
    expect(step.lines.at(-1)?.text).toContain('first amendment')
    expect(officer.choices(step.state).map((c) => c.id)).toEqual([
      '1',
      '2',
      '3',
      '4',
      'nonsense',
    ])
    expect(officer.choices(step.state)[4].label).toBe(
      '(Say something that is not an option)',
    )
  })

  it('keeps every line short and gives the officer his voice', () => {
    for (const q of QUIZ) {
      expect(q.answers).toHaveLength(4)
      expect(`${q.intro} ${q.text}`.length).toBeLessThanOrEqual(240)
    }
    for (const line of play([]).lines) {
      expect(line.text.length).toBeLessThanOrEqual(240)
    }
    expect(play([]).lines.some((l) => l.speaker === 'officer')).toBe(true)
  })

  it('shows each next question as lines, then its choices', () => {
    const step = play(['1'])
    expect(step.state.quiz).toEqual({ question: 1, correct: 1, strikes: 0 })
    expect(text(step)).toContain('stars')
    expect(officer.choices(step.state)[2].label).toBe('50')
  })

  it('passes with all five correct', () => {
    const step = play(['1', '3', '2', '1', '2'])
    expect(step.state.quiz.correct).toBe(5)
    expect(step.state.next).toBe('demi')
    expect(step.state.jailed).toBe(false)
    expect(text(step)).toContain('Ok, you are alright, I guess')
  })

  it('counts answer 4 on question 1', () => {
    expect(play(['4']).state.quiz.correct).toBe(1)
  })

  it('counts answer 5 (bug 3)', () => {
    // Wrong on 1 and 2, right on 3, 4 and 5.
    const late = play(['2', '1', '2', '1', '2'])
    expect(late.state.quiz.correct).toBe(3)
    expect(late.state.next).toBe('demi')
  })

  it('jails with two correct answers', () => {
    const step = play(['1', '3', '1', '2', '1'])
    expect(step.state.quiz.correct).toBe(2)
    expect(step.state.jailed).toBe(true)
    expect(step.state.next).toBe('result')
    const last = step.lines.at(-1)
    expect(last?.text).toBe('GG, NO RE')
    expect(last?.cue).toBe('jail')
    expect(last?.poses).toEqual({ player: 'sad', other: 'angry' })
    expect(step.lines.slice(0, -1).some((l) => l.cue === 'jail')).toBe(false)
  })

  it('keeps the question after a strike', () => {
    const step = play(['nonsense'])
    expect(step.state.quiz).toEqual({ question: 0, correct: 0, strikes: 1 })
    expect(text(step)).toContain("Those weren't even the options?")
    expect(text(step)).toContain('Try again')
    expect(step.state.next).toBeNull()
  })

  it('does not jail after three strikes on two questions', () => {
    const step = play([
      ...Array(3).fill('nonsense'),
      '1',
      ...Array(3).fill('nonsense'),
    ])
    expect(step.state.quiz).toEqual({ question: 1, correct: 1, strikes: 3 })
    expect(step.state.jailed).toBe(false)
    expect(step.state.next).toBeNull()
  })

  it('jails on the fourth strike with the funny guy line', () => {
    const step = play(Array(4).fill('nonsense'))
    expect(step.state.jailed).toBe(true)
    expect(step.state.next).toBe('result')
    expect(text(step)).toContain("Those weren't even the options?")
    expect(text(step)).toContain('funny guy')
    const last = step.lines.at(-1)
    expect(last?.text).toBe('Bye')
    expect(last?.cue).toBe('jail')
    expect(last?.poses).toEqual({ player: 'sad', other: 'angry' })
    expect(step.lines.slice(0, -1).some((l) => l.cue === 'jail')).toBe(false)
  })

  it('rejects an unknown choice', () => {
    expect(() => officer.pick(start(), '9')).toThrow()
  })
})
