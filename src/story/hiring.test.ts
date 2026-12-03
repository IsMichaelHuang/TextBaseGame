import {
  achievements,
  POINTS_NEEDED,
  scoreRows,
  totalPoints,
} from './hiring.ts'
import type { GameState, Profile } from './types.ts'

const winner: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const stateOf = (
  profile: Partial<Profile> = {},
  over: Partial<GameState> = {},
): GameState => ({
  profile: { ...winner, ...profile },
  room: 'result',
  next: null,
  money: 0,
  hasSubstance: false,
  cookiesWon: true,
  jailed: false,
  hired: false,
  fight: { player: 0, techLead: 0 },
  quiz: { question: 0, correct: 0, strikes: 0 },
  cart: { boxes: 0, favorites: 0 },
  ...over,
})
const loser = stateOf(
  { name: 'Zed', gender: 'female', ethnicity: 'Asian', likable: false },
  { cookiesWon: false },
)

describe('scoreRows', () => {
  it('lists the five rows in order', () => {
    expect(scoreRows(stateOf())).toEqual([
      { label: 'Likable', points: 3, won: true },
      { label: 'Bought the right cookies', points: 2, won: true },
      { label: 'Name starts with A to I', points: 1, won: true },
      { label: 'Male', points: 1, won: true },
      { label: 'White', points: 1, won: true },
    ])
  })

  it('keeps the points of a row that is lost', () => {
    const rows = scoreRows(loser)
    expect(rows.map((r) => r.points)).toEqual([3, 2, 1, 1, 1])
    expect(rows.every((r) => !r.won)).toBe(true)
  })
})

describe('totalPoints', () => {
  it('needs 6 points', () => {
    expect(POINTS_NEEDED).toBe(6)
  })
  it('adds every row for a perfect player', () => {
    expect(totalPoints(stateOf())).toBe(8)
  })
  it('gives 5 without likable', () => {
    expect(totalPoints(stateOf({ likable: false }))).toBe(5)
  })
  it('gives 0 for a player with nothing', () => {
    expect(totalPoints(loser)).toBe(0)
  })
})

describe('achievements', () => {
  it('shows the money first', () => {
    expect(achievements(stateOf({}, { money: 20 }))[0]).toBe(
      'Money left: $20',
    )
  })
  it('shows the substance line only with the substance', () => {
    expect(achievements(stateOf())).not.toContain('You found drugs!!!!!')
    expect(achievements(stateOf({}, { hasSubstance: true }))).toContain(
      'You found drugs!!!!!',
    )
  })
  it('hides the cookie line without a cookie win, even in jail', () => {
    const lines = achievements(stateOf({}, { cookiesWon: false, jailed: true }))
    expect(lines.join('\n')).not.toContain('cookies combo')
  })
  it('lists every line in the original order', () => {
    expect(achievements(stateOf({}, { money: 5, hasSubstance: true }))).toEqual(
      [
        'Money left: $5',
        'You found drugs!!!!!',
        'You found the secret Girl Scout cookies combo!!!!!',
        'Your name was cool.',
        'Sad. But men tend to be hired more.',
        "Double sad. But the color of one's skin matters.",
        'I am glad we both think you are likable.',
      ],
    )
  })
  it('shows only the money for a player with nothing', () => {
    expect(achievements(loser)).toEqual(['Money left: $0'])
  })
})
