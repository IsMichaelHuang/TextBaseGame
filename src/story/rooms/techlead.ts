import type { Choice, Line, Room } from '../types.ts'
import { say } from './say.ts'

const hit = (text: string): Line => ({
  ...say(text),
  cue: 'hit',
  poses: { other: 'hit' },
})
const hurt = (text: string): Line => ({
  ...say(text),
  cue: 'hurt',
  poses: { player: 'hurt' },
})

const CHOICES: Choice[] = [
  { id: 'algopro', label: "(Talk about how bad 'AlgoPro' is) (-1)" },
  {
    id: 'crypto',
    label:
      '(Tell him he is a third rate person with a fourth rate Crypto) ' +
      '(-2)',
  },
  {
    id: 'ape',
    label:
      '(Start pounding your fragile chest like the APE you are) ' +
      '(Does nothing)',
  },
  { id: 'confused', label: '(Stand there, confused)' },
]

// What the player does, and the damage to TechLead.
const ATTACKS: Record<string, { line: Line; damage: number }> = {
  algopro: {
    damage: 1,
    line: hit("You talked about how bad 'AlgoPro' is."),
  },
  crypto: {
    damage: 2,
    line: hit(
      'You told him he is a third rate person with a fourth rate Crypto.',
    ),
  },
  ape: {
    damage: 0,
    line: say('You started pounding your fragile chest like the APE you are.'),
  },
}

export const techlead: Room = {
  title: 'East: Two Homeless Men',
  enter: (state) => ({
    state,
    lines: [
      say(
        'You walk down this alley filled with trash and used needles. ' +
          'Your senses heighten as you keep walking while looking for a ' +
          'way out.',
      ),
      say(
        'Hey, you got some spare change? And while you\'re here, do you ' +
          "want to buy my course on 'AlgoPro', which is not a copy of " +
          "'AlgoExpert'?",
        'techlead',
      ),
      say(
        'That startled you, and you proceeded to go into APE MODE and ' +
          'charged at the stranger. Out of fear, the stranger, who turns ' +
          'out to be an Ex-Google, Ex-Facebook, Ex-Husband, and now ' +
          'Ex-Millionaire Patrick Shyu, defended himself.',
      ),
    ],
  }),
  choices: () => CHOICES,
  pick(state, choiceId) {
    const lines: Line[] = []
    let { player, techLead } = state.fight
    if (choiceId === 'confused') {
      player -= 1
      lines.push(
        hurt(
          'Patrick saw your moment of weakness and hit you with the fact ' +
            'that he was a millionaire, Google lead, Facebook employee, ' +
            'husband, and father.',
        ),
      )
    } else {
      const attack = ATTACKS[choiceId]
      if (!attack) throw new Error(`Unknown choice "${choiceId}"`)
      techLead = Math.max(0, techLead - attack.damage)
      lines.push(attack.line)
      if (techLead > 0) {
        player -= 1
        lines.push(hurt('Patrick kept telling you about how great Crypto is.'))
      }
    }
    player = Math.max(0, player)
    const fight = { player, techLead }
    if (player > 0 && techLead > 0) return { state: { ...state, fight }, lines }
    if (player === 0) {
      lines.push(
        say(
          'You lost to Patrick. You left with a heavy heart and a broken ' +
            'pride.',
        ),
      )
      return { state: { ...state, fight, next: 'demi' }, lines }
    }
    lines.push(
      say('You defeated TechLead, but at what cost?'),
      say(
        'You saw on the ground a needle filled with a sort of substance. ' +
          'You took it. Too bad you do not know what is inside, since you ' +
          'never attended any D.A.R.E. rallies back in school.',
      ),
    )
    return {
      state: { ...state, fight, hasSubstance: true, next: 'demi' },
      lines,
    }
  },
}
