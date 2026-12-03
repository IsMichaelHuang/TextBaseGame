import { isWhite } from '../profile.ts'
import type { Choice, Room, Step } from '../types.ts'
import { say } from './say.ts'

const demiSays = (text: string) => say(text, 'demi')

const CHOICES: Choice[] = [
  {
    id: 'substance',
    label:
      'Give her the substance and walk away. You know she will not ' +
      'follow you when she is occupied.',
  },
  {
    id: 'threat',
    label:
      'Threaten to make a tweet about how she is bashing another L.A. ' +
      'small business.',
  },
  {
    id: 'yes',
    label: 'Say Yes, you would like to hear her talk about herself more.',
  },
  { id: 'no', label: 'Say No' },
  {
    id: 'run',
    label: 'Just run as fast as you can. Run, Forrest! Run!',
  },
]

const LINES: Record<string, Step['lines']> = {
  substance: [
    demiSays('Is that what I think it is?'),
    say(
      'Demi started to act more like Gollum from Lord of the Rings with ' +
        'each second, as she was in the presence of that substance from ' +
        'Patrick.',
    ),
    {
      ...say(
        'You offered the needle to her. She snatched it out of your ' +
          'hand as quickly as humanly possible and ran away.',
      ),
      poses: { other: 'grab' },
    },
  ],
  threat: [
    {
      ...demiSays('You would not. (Her eyes widen in fear and confusion.)'),
      poses: { other: 'scared' },
    },
    say(
      'Demi took a step back, and in silence you just walked past her. ' +
        'Before you were out of her earshot, you whispered to her, ' +
        '"Remember my face. I am your worst nightmare."',
    ),
  ],
  run: [
    say(
      'You ran. She gave chase, but a small frozen yogurt shop caught ' +
        'her attention. (You were relieved.)',
    ),
  ],
}

export const demi: Room = {
  title: 'Downtown Hollywood: Demi Lovato',
  enter: (state) => ({
    state,
    lines: [
      say(
        'After some walking around, you encounter the one and only Demi ' +
          'Lovato. Once she notices you, she begins to talk about how, if ' +
          'she had continued her path of destruction and substance ' +
          'abuse, she would have ended up like DMX.',
      ),
      demiSays(
        'If I had not come clean, I would have ended up like DMX. I am ' +
          'so thankful that was not me. Like, do you want to hear about ' +
          'my story?',
      ),
    ],
  }),
  choices: (state) =>
    CHOICES.filter(
      (c) =>
        (c.id !== 'substance' || state.hasSubstance) &&
        (c.id !== 'threat' || !isWhite(state.profile)),
    ),
  pick(state, choiceId) {
    if (choiceId === 'yes' || choiceId === 'no') {
      return {
        state,
        lines: [
          say(
            'It seems she did not even care about the response, as she ' +
              'just kept talking about herself, hoping to get emotions ' +
              'from you.',
          ),
        ],
      }
    }
    const lines = LINES[choiceId]
    if (!lines) throw new Error(`Unknown choice "${choiceId}"`)
    return { state: { ...state, next: 'scouts' }, lines }
  },
}
