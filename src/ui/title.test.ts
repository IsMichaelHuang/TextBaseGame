// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { showTitle } from './title.ts'

let root: HTMLElement
const q = (sel: string) => root.querySelector(sel) as HTMLElement
const button = (name: string) =>
  [...root.querySelectorAll('button')].find(
    (b) => b.textContent === name,
  ) as HTMLButtonElement

beforeEach(() => {
  root = document.createElement('div')
  document.body.append(root)
})
afterEach(() => root.remove())

describe('title', () => {
  it('shows the disclaimer, the credit and two buttons', () => {
    void showTitle(root)
    expect(q('h2').textContent).toBe('A Welcome Message')
    expect(root.textContent).toContain('hence constitutes as fake.')
    expect(root.textContent).toContain('Job Interview is a satire, parody')
    expect(root.textContent).toContain('only for entertainment purposes.')
    expect(root.textContent).toContain('Michael Huang, July 29, 2021')
    expect(button('Play')).toBeDefined()
    expect(button('How to play')).toBeDefined()
  })

  it('focuses Play', () => {
    void showTitle(root)
    expect(document.activeElement).toBe(button('Play'))
  })

  it('shows and hides the help text', () => {
    void showTitle(root)
    const how = button('How to play')
    const help = q('#' + how.getAttribute('aria-controls'))
    expect(how.getAttribute('aria-expanded')).toBe('false')
    expect(help.hidden).toBe(true)
    how.click()
    expect(how.getAttribute('aria-expanded')).toBe('true')
    expect(help.hidden).toBe(false)
    expect(help.textContent).toBe(
      'To play this game, pick the option that you desire. Have fun, ' +
        'and good luck at getting to, and getting accepted at, your job ' +
        'interview.',
    )
    how.click()
    expect(help.hidden).toBe(true)
    expect(how.getAttribute('aria-expanded')).toBe('false')
  })

  it('resolves on Play and empties the root', async () => {
    const done = vi.fn()
    void showTitle(root).then(done)
    button('Play').click()
    await Promise.resolve()
    expect(done).toHaveBeenCalledTimes(1)
    expect(root.childNodes.length).toBe(0)
  })
})
