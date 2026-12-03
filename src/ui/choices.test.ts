// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createChoices } from './choices.ts'

const list = [
  { id: 'a', label: 'Kick him' },
  { id: 'b', label: 'Run' },
  { id: 'c', label: 'Pay' },
]
let root: HTMLElement
const btns = () => [...root.querySelectorAll('button')]
const press = (key: string, init: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  ;(document.activeElement ?? root).dispatchEvent(e)
  return e
}
const flush = () => vi.advanceTimersByTimeAsync(0)
const start = async () => {
  const done = vi.fn()
  const c = createChoices(root)
  const p = c.ask(list)
  void p.then(done)
  return { c, p, done }
}

beforeEach(() => {
  vi.useFakeTimers()
  root = document.createElement('div')
  document.body.append(root)
})
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  root.remove()
})

describe('choices', () => {
  it('builds a labelled group of numbered buttons', async () => {
    await start()
    const g = root.querySelector('[role=group]')!
    expect(g.getAttribute('aria-labelledby')).toBe('dialogue-line')
    expect(btns().map((b) => b.textContent)).toEqual([
      '1 Kick him',
      '2 Run',
      '3 Pay',
    ])
    const num = btns()[0].querySelector('span')!
    expect(num.getAttribute('aria-hidden')).toBe('true')
  })

  it('shows numbers 10 and 11 and gives them no key', async () => {
    const c = createChoices(root)
    const many = Array.from({ length: 11 }, (_, i) => ({
      id: `i${i}`,
      label: `L${i}`,
    }))
    const p = c.ask(many)
    const done = vi.fn()
    void p.then(done)
    expect(btns()[10].textContent).toBe('11 L10')
    await vi.advanceTimersByTimeAsync(300)
    press('1')
    press('0')
    await flush()
    expect(done).toHaveBeenCalledTimes(1)
    expect(done).toHaveBeenCalledWith('i0')
  })

  it('gives the first button focus', async () => {
    await start()
    expect(document.activeElement).toBe(btns()[0])
  })

  it('ignores a click 100 ms in, and picks after 300 ms', async () => {
    const { done } = await start()
    await vi.advanceTimersByTimeAsync(100)
    btns()[1].click()
    await flush()
    expect(done).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(200)
    btns()[1].click()
    await flush()
    expect(done).toHaveBeenCalledWith('b')
  })

  it('ignores number keys in the first 300 ms', async () => {
    const { done } = await start()
    await vi.advanceTimersByTimeAsync(100)
    press('2')
    await flush()
    expect(done).not.toHaveBeenCalled()
  })

  it('resolves once, with the first id, on two fast clicks', async () => {
    const { done } = await start()
    await vi.advanceTimersByTimeAsync(300)
    const [a, b] = btns()
    a.click()
    b.click()
    await flush()
    expect(done).toHaveBeenCalledTimes(1)
    expect(done).toHaveBeenCalledWith('a')
    expect(btns().length).toBe(0)
  })

  it('moves focus with arrows and wraps', async () => {
    await start()
    const b = btns()
    const e = press('ArrowDown')
    expect(e.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(b[1])
    press('ArrowRight')
    expect(document.activeElement).toBe(b[2])
    press('ArrowDown')
    expect(document.activeElement).toBe(b[0])
    press('ArrowUp')
    expect(document.activeElement).toBe(b[2])
    press('ArrowLeft')
    expect(document.activeElement).toBe(b[1])
  })

  it('picks with a number key only while focus is in the group', async () => {
    const { done } = await start()
    await vi.advanceTimersByTimeAsync(300)
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()
    outside.dispatchEvent(
      new KeyboardEvent('keydown', { key: '2', bubbles: true }),
    )
    await flush()
    expect(done).not.toHaveBeenCalled()
    btns()[0].focus()
    press('2')
    await flush()
    expect(done).toHaveBeenCalledWith('b')
    outside.remove()
  })

  it('ignores repeat and modifier keys', async () => {
    const { done } = await start()
    await vi.advanceTimersByTimeAsync(300)
    press('2', { repeat: true })
    press('2', { ctrlKey: true })
    press('2', { altKey: true })
    press('2', { metaKey: true })
    press('9')
    await flush()
    expect(done).not.toHaveBeenCalled()
  })

  it('works again on the same box and keeps the old promise safe', async () => {
    const c = createChoices(root)
    const first = c.ask(list)
    await vi.advanceTimersByTimeAsync(300)
    btns()[0].click()
    expect(await first).toBe('a')
    expect(btns().length).toBe(0)
    const second = c.ask([{ id: 'z', label: 'Zed' }])
    expect(btns().length).toBe(1)
    expect(document.activeElement).toBe(btns()[0])
    await vi.advanceTimersByTimeAsync(300)
    btns()[0].click()
    expect(await second).toBe('z')
  })

  it('shows markup as text', async () => {
    const c = createChoices(root)
    void c.ask([{ id: 'x', label: '<img src=x>' }])
    expect(root.querySelector('img')).toBeNull()
    expect(btns()[0].textContent).toBe('1 <img src=x>')
  })

  // jsdom does not turn keys into clicks, so these tests check that the
  // default action is prevented. A browser test comes with task 13.
  it('stops a repeated Enter or Space from clicking', async () => {
    await start()
    expect(press('Enter', { repeat: true }).defaultPrevented).toBe(true)
    expect(press(' ', { repeat: true }).defaultPrevented).toBe(true)
    expect(press('Enter').defaultPrevented).toBe(false)
    expect(press(' ').defaultPrevented).toBe(false)
  })

  it('stops a Space keyup that has no keydown in the group', async () => {
    await start()
    const up = () => {
      const e = new KeyboardEvent('keyup', {
        key: ' ',
        bubbles: true,
        cancelable: true,
      })
      document.activeElement!.dispatchEvent(e)
      return e.defaultPrevented
    }
    expect(up()).toBe(true)
    press(' ')
    expect(up()).toBe(false)
    expect(up()).toBe(true)
  })
})
