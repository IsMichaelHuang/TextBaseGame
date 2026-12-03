import type { Choice, GameState, Line, Room } from '../types.ts'
import { isWhite } from '../profile.ts'
import { say } from './say.ts'

const coins = (text: string): Line => ({ ...say(text), cue: 'coins' })

const CHOICES: Choice[] = [
  {
    id: 'tweet',
    label:
      'Tweet about his privileges and how he is using it to oppress you, ' +
      'who does not have the luxury of such privilege(s).',
  },
  {
    id: 'kick',
    label:
      'I do not have money or anything worth appraising. (Kick him in ' +
      'the balls and rob him.)',
  },
  {
    id: 'talk',
    label:
      '(Enter into a philosophical discussion on the objective meaning ' +
      'of life and how it is meaningless.)',
  },
]

const SCENES: Record<string, { lines: Line[]; money: number }> = {
  tweet: {
    money: 60,
    lines: [
      say(
        'You proceeded to use your gender or race or both to incite a ' +
          'riot from radical groups of either side. They all swarmed the ' +
          'Tax Collector. On your way out, you noticed he dropped his ' +
          'wallet. You convinced yourself to take it.',
      ),
      say('You went back from where you came from.'),
      coins('You gain 60 bucks.'),
    ],
  },
  kick: {
    money: 40,
    lines: [
      say(
        'You have grown tired of him demanding that you pay. You decided ' +
          'to assault him and then rob him.',
      ),
      {
        ...say('You kicked him in the balls.'),
        cue: 'hit',
        poses: { player: 'kick', other: 'hit' },
      },
      say('*groan in pain* MY VAMPIRIC BALLS!!!', 'taxcula'),
      say(
        'You quickly grabbed his wallet and ran. You dropped some money ' +
          'along the way. You went back from where you came from.',
      ),
      coins('You gain 40 bucks.'),
    ],
  },
  talk: {
    money: 0,
    lines: [
      say(
        'You asked Count Taxcula to sit down with you, so you could talk ' +
          'about how what he is doing is meaningless in the big picture.',
      ),
      say(
        'Wow, I never really thought about it like that. I guess I am ' +
          'just too privileged to ascend to such a mindset.',
        'taxcula',
      ),
      say(
        'After that, you walked back from where you came from, as this ' +
          'was not the path to your job interview.',
      ),
    ],
  },
}

export const taxcula: Room = {
  title: 'North: Tax Collector',
  enter: (state: GameState) => ({
    state,
    lines: [
      say(
        'As you walk down this path, you bump into a sort of tax ' +
          'collector dressed in a cheap vampire costume.',
      ),
      say(
        'I vant to suck your blood. Either through appraisement or you ' +
          'giving me money. I am Count Taxcula. I thought this would be ' +
          'an easier way for people to know that their hopes and dreams ' +
          'are going to be sucked right out of them.',
        'taxcula',
      ),
    ],
  }),
  choices: ({ profile }) =>
    CHOICES.filter(
      (c) =>
        c.id !== 'tweet' || profile.gender !== 'male' || !isWhite(profile),
    ),
  pick(state, choiceId) {
    const scene = SCENES[choiceId]
    if (!scene) throw new Error(`Unknown choice "${choiceId}"`)
    return {
      state: { ...state, money: state.money + scene.money, next: 'demi' },
      lines: scene.lines,
    }
  },
}
