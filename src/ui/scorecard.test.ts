// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GameState } from '../story/types.ts'
import { showScorecard } from './scorecard.ts'

let root: HTMLElement
const q = (sel: string) => root.querySelector(sel) as HTMLElement
const all = (sel: string) => [...root.querySelectorAll(sel)] as HTMLElement[]
const shown = (sel: string) =>
  all(sel).filter((n) => !n.classList.contains('waiting'))
const state = (over: Partial<GameState> = {}): GameState => ({
  profile: {
    name: 'Ann',
    gender: 'female',
    ethnicity: 'Thai',
    likable: true,
    look: 1,
  },
  room: 'result',
  next: null,
  money: 7,
  hasSubstance: false,
  cookiesWon: false,
  jailed: false,
  hired: false,
  fight: { player: 0, techLead: 0 },
  quiz: { question: 0, correct: 0, strikes: 0 },
  cart: { boxes: 0, favorites: 0 },
  ...over,
})
const rowText = (li: HTMLElement) => li.textContent

beforeEach(() => {
  vi.useFakeTimers()
  root = document.createElement('div')
  document.body.append(root)
})
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
  root.remove()
})

describe('scorecard', () => {
  it('has the right heading for each end, and focuses it', () => {
    const cases: [Partial<GameState>, string][] = [
      [{ hired: true }, 'You got the job!'],
      [{}, 'You did not get the job'],
      [{ jailed: true }, 'You went to jail'],
    ]
    for (const [over, text] of cases) {
      root.replaceChildren()
      void showScorecard(root, state(over), { instant: true })
      expect(q('h2').textContent).toBe(text)
      expect(q('h2').getAttribute('tabindex')).toBe('-1')
      expect(document.activeElement).toBe(q('h2'))
    }
  })

  it('shows the name as text under the heading', () => {
    const s = state()
    s.profile.name = '<b>Al</b>'
    void showScorecard(root, s, { instant: true })
    expect(q('.player-name').textContent).toBe('<b>Al</b>')
    expect(q('.player-name').parentElement?.textContent).toBe(
      'Applicant: <b>Al</b>',
    )
    expect(root.querySelector('b')).toBeNull()
  })

  it('lists won and missed rows with split spans', () => {
    void showScorecard(root, state(), { instant: true })
    const rows = all('.rows li')
    expect(rows.map(rowText)).toEqual([
      '+3 Likable',
      '+0 Bought the right cookies',
      '+1 Name starts with A to I',
      '+0 Male',
      '+0 White',
    ])
    expect(rows[0].querySelector('.points')?.textContent).toBe('+3')
    expect(rows[0].querySelector('.label')?.textContent).toBe('Likable')
    expect(rows.map((r) => r.classList.contains('missed'))).toEqual([
      false,
      true,
      false,
      true,
      true,
    ])
  })

  it('shows the total with 8 points', () => {
    const s = state({ cookiesWon: true })
    s.profile.gender = 'male'
    s.profile.ethnicity = 'white'
    void showScorecard(root, s, { instant: true })
    expect(q('.total').textContent).toBe('8 points, 6 needed')
  })

  it('writes 1 point in the singular', () => {
    const s = state()
    s.profile.likable = false
    s.profile.name = 'Zed'
    s.profile.gender = 'male'
    void showScorecard(root, s, { instant: true })
    expect(q('.total').textContent).toBe('1 point, 6 needed')
  })

  it('shows achievements under an h3', () => {
    void showScorecard(root, state(), { instant: true })
    expect(q('h3').textContent).toBe('Achievements')
    expect(all('.achievements li').map(rowText)).toContain('Money left: $7')
  })

  it('shows only achievements after jail', () => {
    const spy = vi.spyOn(globalThis, 'setInterval')
    void showScorecard(root, state({ jailed: true }), { instant: false })
    expect(root.querySelector('.rows')).toBeNull()
    expect(root.querySelector('.total')).toBeNull()
    expect(q('h3').textContent).toBe('Achievements')
    expect(q('.achievements').closest('.waiting')).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })

  it('reveals one row every 350 ms, then total, then achievements', () => {
    const onRow = vi.fn()
    void showScorecard(root, state(), { instant: false, onRow })
    expect(all('.rows li').length).toBe(5)
    expect(shown('.rows li').length).toBe(0)
    expect(q('.total').classList.contains('waiting')).toBe(true)
    expect(onRow).not.toHaveBeenCalled()
    vi.advanceTimersByTime(349)
    expect(shown('.rows li').length).toBe(0)
    vi.advanceTimersByTime(1)
    expect(shown('.rows li').length).toBe(1)
    expect(onRow).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(350 * 4)
    expect(shown('.rows li').length).toBe(5)
    expect(q('.total').classList.contains('waiting')).toBe(true)
    vi.advanceTimersByTime(350)
    expect(q('.total').classList.contains('waiting')).toBe(false)
    expect(onRow).toHaveBeenCalledTimes(6)
    expect(q('.achievements-block').classList.contains('waiting')).toBe(true)
    vi.advanceTimersByTime(350)
    expect(q('.achievements-block').classList.contains('waiting')).toBe(
      false,
    )
    expect(onRow).toHaveBeenCalledTimes(6)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps waiting rows in the reading order', () => {
    void showScorecard(root, state(), { instant: false })
    expect(all('.waiting').length).toBe(7)
    for (const n of all('.waiting')) {
      expect(n.hidden).toBe(false)
      expect(n.hasAttribute('aria-hidden')).toBe(false)
    }
  })

  it('shows everything at once with instant, with no onRow', () => {
    const onRow = vi.fn()
    const spy = vi.spyOn(globalThis, 'setInterval')
    void showScorecard(root, state(), { instant: true, onRow })
    expect(all('.rows li').length).toBe(5)
    expect(all('.waiting').length).toBe(0)
    expect(onRow).not.toHaveBeenCalled()
    expect(spy).not.toHaveBeenCalled()
  })

  it('has Play again from the start, last in the card', () => {
    void showScorecard(root, state(), { instant: false })
    const b = [...root.querySelectorAll('button')].pop() as HTMLElement
    expect(b.textContent).toBe('Play again')
    expect(root.lastElementChild).toBe(b)
  })

  it('stops the timer and resolves on Play again', async () => {
    const done = vi.fn()
    const onRow = vi.fn()
    void showScorecard(root, state(), { instant: false, onRow }).then(done)
    vi.advanceTimersByTime(700)
    q('button').click()
    await Promise.resolve()
    expect(done).toHaveBeenCalledTimes(1)
    expect(root.childNodes.length).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(5000)
    expect(onRow).toHaveBeenCalledTimes(2)
  })
})
