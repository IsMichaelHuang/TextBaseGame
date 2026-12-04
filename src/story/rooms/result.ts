import type { Poses, Room, Step } from '../types.ts'
import { say } from './say.ts'

// The last picture behind the score card shows how it went.
const poses = (hired: boolean, jailed: boolean): Poses =>
  jailed
    ? { player: 'sad', other: 'angry' }
    : hired
      ? { player: 'cheer', other: 'nod' }
      : { player: 'sad' }

export const result: Room = {
  title: 'The Result',
  enter: (state): Step => ({
    state,
    lines: [
      {
        ...say(
          state.hired
            ? 'Congratulations. Winner. Winner. Chicken Dinner!'
            : 'You Lose',
        ),
        poses: poses(state.hired, state.jailed),
      },
    ],
  }),
  choices: () => [],
  pick: () => {
    throw new Error('The result has no choices')
  },
}
