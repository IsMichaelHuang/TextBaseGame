// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Line, Speaker } from '../story/types.ts'
import { createDialogue, type DialogueOptions } from './dialogue.ts'

const names: Record<Speaker, string> = {
  narrator: 'Narrator',
  player: 'Ana',
  taxcula: 'Taxcula',
  techlead: 'Tech Lead',
  officer: 'Officer',
  demi: 'Demi',
  scout: 'Scout',
  manager: 'Manager',
}
const say = (text: string, speaker: Speaker = 'taxcula'): Line => ({
  speaker,
  text,
})
let root: HTMLElement
const q = (sel: string) => root.querySelector(sel) as HTMLElement
const live = () => document.querySelector('#dialogue-line') as HTMLElement
const typed = () => q('.dialogue-text').textContent
const visible = () => q('.dialogue-text span:not(.untyped)').textContent
const next = () => q('button') as HTMLButtonElement
const opts = (o: Partial<DialogueOptions> = {}): DialogueOptions => ({
  instant: false,
  ...o,
})
const flush = () => vi.advanceTimersByTimeAsync(0)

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
  document.querySelector('#dialogue-line')?.remove() // it is a sibling
})

describe('dialogue', () => {
  it('types one character every 10 ms and keeps the full text', async () => {
    const d = createDialogue(root, names)
    void d.play([say('Hello there')], opts())
    expect(visible()).toBe('')
    await vi.advanceTimersByTimeAsync(60)
    expect(visible()).toBe('Hello ')
    expect(typed()).toBe('Hello there')
    expect(q('.untyped').textContent).toBe('there')
  })

  it('has the right structure and focus', () => {
    const d = createDialogue(root, names)
    void d.play([say('Hi')], opts())
    expect(q('.dialogue-text').getAttribute('aria-hidden')).toBe('true')
    expect(live().getAttribute('role')).toBe('status')
    expect(live().classList.contains('visually-hidden')).toBe(true)
    expect(next().textContent).toBe('Next')
    expect(document.activeElement).toBe(next())
  })

  it('puts the full line in the live region at once', () => {
    const d = createDialogue(root, names)
    void d.play([say('Pay up')], opts())
    expect(live().textContent).toBe('Taxcula: Pay up')
    expect(q('.dialogue-name').textContent).toBe('Taxcula')
  })

  it('keeps the live region outside of the box, always shown', () => {
    root.hidden = true
    const d = createDialogue(root, names)
    expect(root.contains(live())).toBe(false)
    expect(live().closest('[hidden]')).toBeNull()
    expect(live().textContent).toBe('')
    void d.play([say('Pay up')], opts())
    expect(live().closest('[hidden]')).toBeNull()
    d.clear()
    expect(live().textContent).toBe('')
  })

  it('adds a no-break space when a line repeats', async () => {
    const d = createDialogue(root, names)
    void d.play([say('Try again.'), say('Try again.')], opts())
    const first = live().textContent
    await vi.advanceTimersByTimeAsync(1300)
    next().click()
    await flush()
    expect(first).toBe('Taxcula: Try again.')
    expect(live().textContent).toBe('Taxcula: Try again.\u00a0')
    expect(q('.dialogue-text').textContent).toBe('Try again.')
  })

  it('adds the space when a new step repeats the last line', async () => {
    const d = createDialogue(root, names)
    void d.play([say('Again')], opts({ instant: true }))
    next().click()
    await flush()
    void d.play([say('Again')], opts({ instant: true }))
    expect(live().textContent).toBe('Taxcula: Again\u00a0')
  })

  it('shows no name for the narrator', async () => {
    const d = createDialogue(root, names)
    void d.play([say('It rains.', 'narrator')], opts())
    expect(q('.dialogue-name').textContent).toBe('')
    expect(live().textContent).toBe('It rains.')
  })

  it('first press completes the line, second moves on', async () => {
    const d = createDialogue(root, names)
    const onLine = vi.fn()
    void d.play([say('First line'), say('Second')], opts({ onLine }))
    await vi.advanceTimersByTimeAsync(30)
    next().click()
    expect(visible()).toBe('First line')
    expect(onLine).toHaveBeenCalledTimes(1)
    next().click()
    expect(onLine).toHaveBeenCalledTimes(2)
    expect(visible()).toBe('')
    expect(typed()).toBe('Second')
  })

  it('resolves after the last press and hides the button', async () => {
    const d = createDialogue(root, names)
    const done = vi.fn()
    void d.play([say('Only')], opts()).then(done)
    next().click()
    await flush()
    expect(done).toHaveBeenCalledTimes(1)
    expect(next().hidden).toBe(true)
  })

  it('resolves when the last line ends by time', async () => {
    const d = createDialogue(root, names)
    const done = vi.fn()
    void d.play([say('Only')], opts()).then(done)
    await vi.advanceTimersByTimeAsync(100)
    expect(done).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('catches up in one step and ends within 1.2 seconds', async () => {
    const d = createDialogue(root, names)
    const done = vi.fn()
    const long = 'x'.repeat(500)
    void d.play([say(long)], opts()).then(done)
    await vi.advanceTimersByTimeAsync(1200)
    expect(done).toHaveBeenCalledTimes(1)
    expect(typed()).toBe(long)
  })

  it('is complete and correct after 10 s in one timer step', async () => {
    const d = createDialogue(root, names)
    const done = vi.fn()
    void d.play([say('Slow tab line')], opts()).then(done)
    vi.spyOn(performance, 'now').mockReturnValue(
      performance.now() + 10000,
    )
    await vi.advanceTimersByTimeAsync(30)
    expect(typed()).toBe('Slow tab line')
    expect(done).toHaveBeenCalledTimes(1)
  })

  it('instant shows the full line and still needs a press', async () => {
    const d = createDialogue(root, names)
    const done = vi.fn()
    const onLetter = vi.fn()
    void d.play([say('One'), say('Two')], opts({ instant: true, onLetter }))
      .then(done)
    expect(visible()).toBe('One')
    await vi.advanceTimersByTimeAsync(500)
    expect(visible()).toBe('One')
    next().click()
    expect(visible()).toBe('Two')
    await flush()
    expect(done).toHaveBeenCalledTimes(1)
    expect(onLetter).not.toHaveBeenCalled()
  })

  it('shows markup as text', () => {
    const d = createDialogue(root, names)
    void d.play([say('<img src=x>')], opts({ instant: true }))
    expect(root.querySelector('img')).toBeNull()
    expect(typed()).toBe('<img src=x>')
  })

  it('runs onLine once per line, in order', async () => {
    const d = createDialogue(root, names)
    const seen: string[] = []
    void d.play(
      [say('a'), say('b'), say('c')],
      opts({ instant: true, onLine: (l) => seen.push(l.text) }),
    )
    next().click()
    next().click()
    next().click()
    await flush()
    expect(seen).toEqual(['a', 'b', 'c'])
  })

  it('runs onLetter once per step, and not for a press', async () => {
    const d = createDialogue(root, names)
    const onLetter = vi.fn()
    void d.play([say('abcdefghij')], opts({ onLetter }))
    await vi.advanceTimersByTimeAsync(30)
    expect(visible()).toBe('abc')
    expect(onLetter).toHaveBeenCalledTimes(1)
    expect(onLetter).toHaveBeenCalledWith('taxcula')
    next().click()
    expect(visible()).toBe('abcdefghij')
    expect(onLetter).toHaveBeenCalledTimes(1)
  })

  it('skips onLetter when the newest character is a space', async () => {
    const d = createDialogue(root, names)
    const onLetter = vi.fn()
    void d.play([say('abc   def')], opts({ onLetter }))
    await vi.advanceTimersByTimeAsync(30)
    onLetter.mockClear()
    await vi.advanceTimersByTimeAsync(30)
    expect(visible()).toBe('abc   def'.slice(0, 6))
    expect(onLetter).not.toHaveBeenCalled()
  })

  it('does not cut an emoji', async () => {
    const d = createDialogue(root, names)
    void d.play([say('A👨‍👩‍👧BCDE')], opts())
    await vi.advanceTimersByTimeAsync(30)
    expect(visible()).toBe('A👨‍👩‍👧B')
  })

  it('ignores a repeated keydown and stops its click', () => {
    const d = createDialogue(root, names)
    void d.play([say('Hello there'), say('Next')], opts())
    const e = new KeyboardEvent('keydown', {
      key: 'Enter',
      repeat: true,
      cancelable: true,
      bubbles: true,
    })
    next().dispatchEvent(e)
    expect(e.defaultPrevented).toBe(true)
    const e2 = new KeyboardEvent('keydown', {
      key: 'Enter',
      cancelable: true,
      bubbles: true,
    })
    next().dispatchEvent(e2)
    expect(e2.defaultPrevented).toBe(false)
  })

  it('plays again on one box, and an empty list does nothing', async () => {
    const d = createDialogue(root, names)
    void d.play([say('One')], opts({ instant: true }))
    await flush()
    expect(next().hidden).toBe(true)
    await d.play([], opts())
    expect(next().hidden).toBe(true)
    void d.play([say('Again'), say('Two')], opts({ instant: true }))
    expect(next().hidden).toBe(false)
    expect(typed()).toBe('Again')
    expect(root.querySelectorAll('button').length).toBe(1)
  })

  it('shows the portrait of the speaker, and none for the narrator', () => {
    const heads = { taxcula: document.createElement('canvas') }
    const d = createDialogue(root, names, (who) =>
      who === 'taxcula' ? heads.taxcula : null,
    )
    void d.play([say('Hi'), say('Quiet', 'narrator')], opts({ instant: true }))
    const frame = q('.dialogue-portrait')
    expect(frame.hidden).toBe(false)
    expect(frame.getAttribute('aria-hidden')).toBe('true')
    expect(frame.firstChild).toBe(heads.taxcula)
    next().click()
    expect(frame.hidden).toBe(true)
  })

  it('has no portrait without a portrait function', () => {
    const d = createDialogue(root, names)
    void d.play([say('Hi')], opts({ instant: true }))
    expect(q('.dialogue-portrait').hidden).toBe(true)
  })
})
