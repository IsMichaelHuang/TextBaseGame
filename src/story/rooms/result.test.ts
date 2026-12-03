import { newGame } from '../engine.ts'
import type { Profile } from '../types.ts'
import { result } from './result.ts'

const p: Profile = {
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
}
const enter = (over: object) =>
  result.enter({ ...newGame(p), room: 'result', ...over })

describe('result', () => {
  it('has the title and no choices', () => {
    expect(result.title).toBe('The Result')
    expect(result.choices(newGame(p))).toEqual([])
    expect(() => result.pick(newGame(p), 'x')).toThrow()
  })

  it('tells a win', () => {
    const step = enter({ hired: true })
    expect(step.lines).toEqual([
      {
        speaker: 'narrator',
        text: 'Congratulations. Winner. Winner. Chicken Dinner!',
        poses: { player: 'cheer', other: 'nod' },
      },
    ])
    expect(step.state.hired).toBe(true)
  })

  it('tells a loss, also after jail', () => {
    const lose = (poses: object) => [
      { speaker: 'narrator', text: 'You Lose', poses },
    ]
    // A rejection has no officer, so only the player reacts.
    expect(enter({}).lines).toEqual(lose({ player: 'sad' }))
    expect(enter({ jailed: true, hired: false }).lines).toEqual(
      lose({ player: 'sad', other: 'angry' }),
    )
  })
})
