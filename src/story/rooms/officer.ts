import { isWhite } from '../profile.ts'
import type { Choice, GameState, Line, Room, Step } from '../types.ts'
import { QUIZ } from './quiz.ts'
import { say } from './say.ts'

const officerSays = (text: string): Line => say(text, 'officer')

const jailLine = (text: string): Line => ({
  ...officerSays(text),
  cue: 'jail',
  poses: { player: 'sad', other: 'angry' },
})

const question = (n: number): Line => {
  const { intro, text } = QUIZ[n]
  return officerSays(`${intro} ${text}`)
}

const jail = (state: GameState, lines: Line[]): Step => ({
  state: { ...state, jailed: true, next: 'result' },
  lines,
})

const GREETING = [
  say(
    'As you are trying to find the building for your job interview, you ' +
      'bump into a Police Officer. You proceed to greet him.',
  ),
  say('Good day, officer.', 'player'),
]

const choices = (state: GameState): Choice[] => [
  ...QUIZ[state.quiz.question].answers.map((label, i) => ({
    id: String(i + 1),
    label,
  })),
  { id: 'nonsense', label: '(Say something that is not an option)' },
]

export const officer: Room = {
  title: 'South: The Busy Streets of Hollywood',
  enter(state) {
    if (isWhite(state.profile)) {
      const [title, noun] =
        state.profile.gender === 'male'
          ? ['sir', 'gentleman']
          : ["ma'am", 'lady']
      return {
        state: { ...state, next: 'demi' },
        lines: [
          ...GREETING,
          officerSays(
            `Good day to you, good ${title}. Be careful, these streets ` +
              `are not safe for a fine ${noun} like you. You best move ` +
              'along.',
          ),
        ],
      }
    }
    return {
      state,
      lines: [
        ...GREETING,
        officerSays(
          'Halt for one moment. It is a new law of the city for me to ' +
            'test you on anything. If you refuse or fail it, it is ' +
            'straight to ADX Florence you go.',
        ),
        say(
          'You cannot disagree or not comply, as his right hand is ' +
            'tightly gripped onto the holster of his service weapon.',
        ),
        question(0),
      ],
    }
  },
  choices,
  pick(state, choiceId) {
    const { question: n, correct, strikes } = state.quiz
    if (!choices(state).some((c) => c.id === choiceId)) {
      throw new Error(`Unknown choice "${choiceId}"`)
    }
    if (choiceId === 'nonsense') {
      if (strikes + 1 < 4) {
        return {
          state: { ...state, quiz: { ...state.quiz, strikes: strikes + 1 } },
          lines: [officerSays("Those weren't even the options? Try again.")],
        }
      }
      return jail(state, [
        officerSays("Those weren't even the options?"),
        officerSays(
          'Ok, we got a funny guy, huh? Guess what? Straight to jail.',
        ),
        jailLine('Bye'),
      ])
    }
    const right = QUIZ[n].correct.includes(Number(choiceId)) ? 1 : 0
    const quiz = { question: n + 1, correct: correct + right, strikes: 0 }
    if (n + 1 < QUIZ.length) {
      return { state: { ...state, quiz }, lines: [question(n + 1)] }
    }
    const done = { ...state, quiz }
    if (quiz.correct >= 3) {
      return {
        state: { ...done, next: 'demi' },
        lines: [officerSays('Ok, you are alright, I guess.')],
      }
    }
    return jail(done, [jailLine('GG, NO RE')])
  },
}
