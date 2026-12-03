import type { Choice, GameState, Line, Room, RoomId } from '../types.ts'
import { isWhite } from '../profile.ts'

const STREETS: { id: string; room: RoomId; label: string }[] = [
  {
    id: 'north',
    room: 'taxcula',
    label:
      'North: In the distance, a man seems to be looking back at you. ' +
      'You cannot make out who it is.',
  },
  {
    id: 'east',
    room: 'techlead',
    label:
      'East: In the distance, you notice an alley. It seems to be ' +
      'populated by strangers.',
  },
  {
    id: 'south',
    room: 'officer',
    label:
      'South: Over the horizon, you notice a person. They look like ' +
      'a law enforcer.',
  },
  {
    id: 'west',
    room: 'demi',
    label:
      'West: Over yonder, you notice a familiar face. You do not know ' +
      'who it is, but you think she is someone famous.',
  },
]

const say = (text: string): Line => ({ speaker: 'narrator', text })

export const crossroads: Room = {
  title: 'The Heart of Hollywood',
  enter(state: GameState) {
    const { profile } = state
    const gender = profile.gender === 'male' ? 'a Male' : 'Not Male'
    const race = isWhite(profile) ? 'Majority' : 'Minority'
    const likable = profile.likable ? 'likable' : 'Not likable'
    return {
      state,
      lines: [
        say(
          `You are known as ${profile.name}. You are ${gender}. ` +
            `You are also the ${race} race. ` +
            `And you personally are ${likable}.`,
        ),
        say(
          'You are in the heart of Hollywood. You are trying to get to ' +
            'your job interview. Which route would you take?',
        ),
      ],
    }
  },
  choices: (): Choice[] => STREETS.map(({ id, label }) => ({ id, label })),
  pick(state, choiceId) {
    const street = STREETS.find((s) => s.id === choiceId)
    if (!street) throw new Error(`Unknown street "${choiceId}"`)
    return { state: { ...state, next: street.room }, lines: [] }
  },
}
