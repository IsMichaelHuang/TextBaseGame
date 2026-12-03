import type { Room, Step } from '../types.ts'
import { say } from './say.ts'

export const result: Room = {
  title: 'The Result',
  enter: (state): Step => ({
    state,
    lines: [
      say(
        state.hired && !state.jailed
          ? 'Congratulations. Winner. Winner. Chicken Dinner!'
          : 'You Lose',
      ),
    ],
  }),
  choices: () => [],
  pick: () => {
    throw new Error('The result has no choices')
  },
}
