import type { Line, Room, Step } from '../types.ts'
import { say } from './say.ts'

export const COOKIES: string[] = [
  'Samoas',
  'Tagalongs',
  'Do-si-dos',
  'Thin Mints',
  'Toffee-tastic',
  "S'Mores",
  'Lemon-Ups',
  'Trefoils',
  'Lemonades',
  'Toast-Yays!',
  'Caramel Chocolate Chip',
]

const PRICE = 5
const GOAL = 8

const scout = (text: string): Line => say(text, 'scout')

const RUN = say(
  'Out of sheer desperation, you acted manic and ran straight at them. ' +
    'This worked, but you were scared that your employer might have ' +
    'seen you.',
)
const LIE = say(
  'By the way, I lied. The cookies are actually sorted from most ' +
    'favorites to least.',
)

const INTRO: Line[] = [
  say(
    'You finally see the building you are supposed to be at for the ' +
      'interview. You went over to a car window to make sure you look ' +
      'picture ready for the interview.',
  ),
  say(
    'As you approach the building, you are stopped and surrounded by ' +
      'girl scouts. There are too many to fight or run away from. You ' +
      "think to yourself, 'Is this my final obstacle before getting " +
      "that sweet job?'",
  ),
  scout('Hello, would you like to buy some cookies?'),
  say('You declined, but they still would not budge.'),
  scout(
    'I am sorry, but to let you go on any further you must buy 8 total ' +
      'boxes of cookies from the first two most popular selections.',
  ),
  say('The scouts then whipped out all assortments of cookies.'),
  scout(
    'Due to low cookie sales, we were given orders by corporate to be ' +
      'more confrontational. Now please do us both a favor and buy the ' +
      'cookies. Sarah over there has put three adults behind bars, by any ' +
      'means, I may add.',
  ),
]

export const scouts: Room = {
  title: 'Further West: Girl Scouts',
  enter(state): Step {
    if (state.money < PRICE) {
      return {
        state: { ...state, next: 'interview' },
        lines: [...INTRO, RUN],
      }
    }
    return {
      state,
      lines: [
        ...INTRO,
        say(
          'It is OK, I have ordered these from least to most favorite.',
        ),
      ],
    }
  },
  choices: () =>
    COOKIES.map((label, i) => ({ id: `cookie-${i + 1}`, label })),
  pick(state, choiceId): Step {
    const n = Number(/^cookie-(\d+)$/.exec(choiceId)?.[1])
    const name = COOKIES[n - 1]
    if (!name) throw new Error(`Unknown choice "${choiceId}"`)
    const cart = {
      boxes: state.cart.boxes + 1,
      favorites: state.cart.favorites + (n <= 2 ? 1 : 0),
    }
    const money = Math.max(0, state.money - PRICE)
    const bought: Line = {
      ...say(`You bought a box of ${name}.`),
      cue: 'cookie',
    }
    const next = { ...state, cart, money }
    if (cart.favorites >= GOAL) {
      return {
        state: { ...next, cookiesWon: true, next: 'interview' },
        lines: [bought, scout('Thank you, come again.')],
      }
    }
    if (money < PRICE) {
      return {
        state: { ...next, next: 'interview' },
        lines: [bought, RUN, LIE],
      }
    }
    return { state: next, lines: [bought] }
  },
}
