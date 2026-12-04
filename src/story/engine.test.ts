import {
  createEngine,
  FULL_HEALTH,
  newGame,
  type Rooms,
} from './engine.ts'
import { crossroads } from './rooms/crossroads.ts'
import type { Profile, Room, RoomId } from './types.ts'

const profile: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const ids: RoomId[] = [
  'taxcula',
  'techlead',
  'officer',
  'demi',
  'scouts',
  'interview',
  'result',
]

// A stub room says its own id. "talk" ends it with a line.
// "quiet" ends it with no line. "rich" gives $60 and a substance.
function stub(id: RoomId): Room {
  return {
    title: `Stub ${id}`,
    enter: (state) => ({
      state,
      lines: [{ speaker: 'narrator', text: `in ${id}` }],
    }),
    choices: () => [
      { id: 'talk', label: 'Talk' },
      { id: 'quiet', label: 'Quiet' },
      { id: 'rich', label: 'Rich' },
    ],
    pick: (state, choiceId) => {
      if (choiceId === 'rich') {
        return {
          state: { ...state, money: 60, hasSubstance: true },
          lines: [],
        }
      }
      const bye = { speaker: 'narrator' as const, text: 'bye' }
      const lines = choiceId === 'talk' ? [bye] : []
      return { state: { ...state, next: 'result' }, lines }
    },
  }
}
const rooms = Object.fromEntries(ids.map((id) => [id, stub(id)])) as Rooms
rooms.crossroads = crossroads
const engine = createEngine(rooms)

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze)
    Object.freeze(value)
  }
  return value
}

describe('newGame', () => {
  it('starts with no money, no substance and full health', () => {
    const s = newGame(profile)
    expect(s.room).toBe('crossroads')
    expect(s.next).toBeNull()
    expect(s.money).toBe(0)
    expect(s.hasSubstance).toBe(false)
    expect(s.fight).toEqual({ player: 3, techLead: 3 })
    expect(s.quiz).toEqual({ question: 0, correct: 0, strikes: 0 })
    expect(s.cart).toEqual({ boxes: 0, favorites: 0 })
    expect(s.cookiesWon || s.jailed || s.hired).toBe(false)
  })
})

describe('engine', () => {
  it('starts in the crossroads', () => {
    const step = engine.start(profile)
    expect(engine.title(step.state)).toBe('The Heart of Hollywood')
    expect(step.lines.length).toBeGreaterThan(0)
  })

  it('resets money and substance on a new start (bug 5)', () => {
    const first = engine.start(profile).state
    const south = engine.pick(first, 'south').state
    const rich = engine.pick(south, 'rich').state
    expect(rich.money).toBe(60)
    expect(rich.hasSubstance).toBe(true)
    const again = engine.start(profile).state
    expect(again.money).toBe(0)
    expect(again.hasSubstance).toBe(false)
  })

  it('throws on a choice that is not listed (bug 4)', () => {
    const state = engine.start(profile).state
    expect(() => engine.pick(state, 'up')).toThrow(Error)
    expect(() => engine.pick(state, 'continue')).toThrow(Error)
  })

  it('does not change a frozen state', () => {
    const state = deepFreeze(engine.start(profile).state)
    const stepIn = engine.pick(state, 'north').state
    expect(() => engine.pick(deepFreeze(stepIn), 'talk')).not.toThrow()
  })

  it.each([
    ['north', 'taxcula'],
    ['east', 'techlead'],
    ['south', 'officer'],
    ['west', 'demi'],
  ])('enters the %s room with one pick', (street, room) => {
    const step = engine.pick(engine.start(profile).state, street)
    expect(step.state.room).toBe(room)
    expect(step.state.next).toBeNull()
    expect(step.lines[0]?.text).toBe(`in ${room}`)
    expect(engine.title(step.state)).toBe(`Stub ${room}`)
  })

  it('offers only continue when lines end a room', () => {
    const inRoom = engine.pick(engine.start(profile).state, 'north').state
    const done = engine.pick(inRoom, 'talk')
    expect(done.lines).toHaveLength(1)
    expect(engine.choices(done.state)).toEqual([
      { id: 'continue', label: 'Continue' },
    ])
    const next = engine.pick(done.state, 'continue')
    expect(next.state.room).toBe('result')
    expect(next.state.next).toBeNull()
    expect(next.lines[0]?.text).toBe('in result')
  })

  it('enters the next room at once when a pick has no lines', () => {
    const inRoom = engine.pick(engine.start(profile).state, 'north').state
    const step = engine.pick(inRoom, 'quiet')
    expect(step.state.room).toBe('result')
    expect(step.state.next).toBeNull()
    expect(step.lines[0]?.text).toBe('in result')
  })
})

describe('FULL_HEALTH', () => {
  it('is 3, and a new game starts both sides with it', () => {
    expect(FULL_HEALTH).toBe(3)
    expect(newGame(profile).fight).toEqual({
      player: FULL_HEALTH,
      techLead: FULL_HEALTH,
    })
  })
})
