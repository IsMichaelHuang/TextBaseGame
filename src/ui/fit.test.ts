// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { keepFit } from './fit.ts'

const page = document.documentElement
const tick = () => new Promise((r) => setTimeout(r))

describe('keepFit', () => {
  let box: HTMLElement
  let need: number // the page height, at a text size of 1
  let reads: number
  const fit = () => box.style.getPropertyValue('--fit')

  beforeEach(() => {
    document.body.replaceChildren()
    box = document.createElement('div')
    box.className = 'text'
    const line = document.createElement('p')
    for (const name of ['typed', 'untyped']) {
      const span = document.createElement('span')
      span.className = name
      line.append(span)
    }
    const panel = document.createElement('div')
    panel.className = 'panel'
    box.append(line, panel)
    document.body.append(box)
    need = 700
    reads = 0
    // The page is 800 high. Its content shrinks with --fit.
    Object.defineProperty(page, 'clientHeight', {
      configurable: true,
      get: () => 800,
    })
    Object.defineProperty(page, 'scrollHeight', {
      configurable: true,
      get: () => {
        reads++
        return need * Number(fit() || 1)
      },
    })
    keepFit(box)
  })

  const change = async () => {
    box.querySelector('.panel')!.append(document.createElement('i'))
    await tick()
  }

  it('keeps 1 when the page fits', async () => {
    await change()
    expect(fit()).toBe('1')
  })

  it('shrinks the text until the page fits', async () => {
    need = 1000
    await change()
    expect(Number(fit())).toBeLessThanOrEqual(0.8)
    expect(Number(fit())).toBeGreaterThan(0.7)
  })

  it('goes back to 1 when nothing fits, even at the minimum', async () => {
    need = 5000
    await change()
    expect(fit()).toBe('1')
  })

  it('grows back when there is room again', async () => {
    need = 1000
    await change()
    expect(fit()).not.toBe('1')
    need = 700
    await change()
    expect(fit()).toBe('1')
  })

  it('runs again when a part is shown or hidden', async () => {
    need = 1000
    box.querySelector('.panel')!.setAttribute('hidden', '')
    await tick()
    expect(fit()).not.toBe('1')
  })

  it('runs again on resize', async () => {
    need = 1000
    window.dispatchEvent(new Event('resize'))
    expect(Number(fit())).toBeLessThanOrEqual(0.8)
  })

  it('ignores the letters that the dialogue types', async () => {
    need = 1000
    box.querySelector('.typed')!.textContent = 'H'
    box.querySelector('.untyped')!.textContent = 'ello'
    await tick()
    expect(reads).toBe(0)
    expect(fit()).toBe('')
  })

  it('runs again when the fonts have loaded', async () => {
    const listeners: (() => void)[] = []
    const fonts = {
      addEventListener: (_: string, f: () => void) => listeners.push(f),
    }
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: fonts,
    })
    keepFit(box)
    need = 1000
    listeners.forEach((f) => f())
    expect(Number(fit())).toBeLessThanOrEqual(0.8)
    Reflect.deleteProperty(document, 'fonts')
  })
})
