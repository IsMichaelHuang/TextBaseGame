import type {
  Choice,
  GameState,
  Profile,
  Room,
  RoomId,
  Step,
} from './types.ts'

export type Rooms = Record<RoomId, Room>
export interface Engine {
  start(profile: Profile): Step
  title(state: GameState): string
  choices(state: GameState): Choice[]
  pick(state: GameState, choiceId: string): Step
}

/** The hearts of the player and of TechLead at the start of a fight. */
export const FULL_HEALTH = 3

export function newGame(profile: Profile): GameState {
  return {
    profile,
    room: 'crossroads',
    next: null,
    money: 0,
    hasSubstance: false,
    cookiesWon: false,
    jailed: false,
    hired: false,
    fight: { player: FULL_HEALTH, techLead: FULL_HEALTH },
    quiz: { question: 0, correct: 0, strikes: 0 },
    cart: { boxes: 0, favorites: 0 },
  }
}

const CONTINUE: Choice = { id: 'continue', label: 'Continue' }

export function createEngine(rooms: Rooms): Engine {
  const choices = (state: GameState): Choice[] =>
    state.next ? [CONTINUE] : rooms[state.room].choices(state)

  // The old room is over. Make a new state and enter the next room.
  function enterNext(state: GameState): Step {
    const room = state.next as RoomId
    return rooms[room].enter({ ...state, room, next: null })
  }

  return {
    start: (profile) => rooms.crossroads.enter(newGame(profile)),
    title: (state) => rooms[state.room].title,
    choices,
    pick(state, choiceId) {
      if (!choices(state).some((c) => c.id === choiceId)) {
        throw new Error(`Unknown choice "${choiceId}" in ${state.room}`)
      }
      if (state.next) return enterNext(state)
      const step = rooms[state.room].pick(state, choiceId)
      return step.state.next && step.lines.length === 0
        ? enterNext(step.state)
        : step
    },
  }
}
