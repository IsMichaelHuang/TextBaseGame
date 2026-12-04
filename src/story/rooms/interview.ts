import { POINTS_NEEDED, totalPoints } from '../hiring.ts'
import { hasCoolName } from '../profile.ts'
import type { Line, Room, Step } from '../types.ts'
import { say } from './say.ts'

const manager = (text: string): Line => say(text, 'manager')

const NO_COOKIES =
  "Man, I don't know how you did it, but the reason why I am stuck " +
  'here is because of those Girl Scouts. They run me clean each time ' +
  'I come to work. I tried to not bring anything, but they would just ' +
  'take my shoes or slash my tires.'
const COOKIES =
  'Yeah, I would have done the same. Those Girl Scouts are insane.'

export const interview: Room = {
  title: 'Final Destination',
  enter(state): Step {
    const { name } = state.profile
    const hired = totalPoints(state) >= POINTS_NEEDED
    const decision: Line = hired
      ? {
          ...manager('Well, looks good. You are hired.'),
          cue: 'hired',
          poses: { player: 'cheer', other: 'nod' },
        }
      : {
          ...manager(
            "Sorry, it seems like you don't even meet the requirements " +
              'of flipping burgers or talking to strangers.',
          ),
          cue: 'rejected',
          poses: { player: 'sad', other: 'shake' },
        }
    return {
      state: { ...state, hired, next: 'result' },
      lines: [
        say(
          'You finally made it. The job of your dreams in the heart of ' +
            "Hollywood. McDonald. Where people who couldn't make it " +
            'come, so they would not have to go back home and face ' +
            'their families and their own shame.',
        ),
        say(
          'You saw the manager as he asked you to come in. He is ready ' +
            'for the interview.',
        ),
        manager(
          `Hello, welcome to McDonald, ${name}. Let me see your resume.`,
        ),
        manager(state.cookiesWon ? COOKIES : NO_COOKIES),
        manager(
          hasCoolName(state.profile)
            ? `${name}, I like that name. It suits you very much.`
            : `${name}, huh? That's one funny name.`,
        ),
        decision,
      ],
    }
  },
  choices: () => [],
  pick: () => {
    throw new Error('The interview has no choices')
  },
}
