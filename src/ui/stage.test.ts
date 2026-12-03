// @vitest-environment jsdom
import { afterEach, beforeEach, vi } from 'vitest'
import type { View } from '../art/staging.ts'
import { getSprite } from '../art/sprites/index.ts'
import type { Motion } from './motion.ts'
import { createStage } from './stage.ts'

vi.mock('../art/sprites/index.ts', () => ({
  getSprite: vi.fn((_id: string, pose?: string) => ({
    width: pose ? 40 : 48,
    height: 76,
    pixels: [],
  })),
}))

const view: View = {
  scene: 'tax-alley',
  actors: [
    { who: 'other', sprite: 'taxcula', x: 94, flip: false },
    { who: 'player', sprite: 'look-1', x: 184, flip: true },
  ],
}
const g = {
  save: vi.fn(),
  restore: vi.fn(),
  translate: vi.fn(),
  scale: vi.fn(),
  fillRect: vi.fn(),
  drawImage: vi.fn(),
  imageSmoothingEnabled: true,
}
const hide = (hidden: boolean) =>
  Object.defineProperty(document, 'hidden', {
    value: hidden,
    configurable: true,
  })

function setup(on = true) {
  const motion: Motion = { on, toggle() {}, onChange() {} }
  const canvas = document.createElement('canvas')
  return { motion, canvas, stage: createStage(canvas, motion) }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    g as unknown as CanvasRenderingContext2D,
  )
  vi.mocked(getSprite).mockClear()
  g.drawImage.mockClear()
  hide(false)
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('createStage', () => {
  it('sets the size, no smoothing and aria-hidden', () => {
    const { canvas } = setup()
    expect([canvas.width, canvas.height]).toEqual([320, 180])
    expect(g.imageSmoothingEnabled).toBe(false)
    expect(canvas.getAttribute('aria-hidden')).toBe('true')
  })
  it('draws at once on show and measures the first paint', () => {
    const { stage } = setup()
    stage.show(view)
    expect(g.drawImage).toHaveBeenCalled()
    expect(performance.getEntriesByName('scene:tax-alley', 'measure'))
      .toHaveLength(1)
    stage.show(view)
    expect(performance.getEntriesByName('scene:tax-alley', 'measure'))
      .toHaveLength(1)
  })
  it('draws every 520 ms while motion is on', () => {
    const { stage } = setup()
    stage.show(view)
    g.drawImage.mockClear()
    vi.advanceTimersByTime(1040)
    expect(g.drawImage.mock.calls.length).toBeGreaterThanOrEqual(10)
  })
  it('does not draw with motion off', () => {
    const { stage } = setup(false)
    stage.show(view)
    g.drawImage.mockClear()
    vi.advanceTimersByTime(2000)
    expect(g.drawImage).not.toHaveBeenCalled()
  })
  it('does not draw in a hidden tab', () => {
    const { stage } = setup()
    stage.show(view)
    g.drawImage.mockClear()
    hide(true)
    vi.advanceTimersByTime(2000)
    expect(g.drawImage).not.toHaveBeenCalled()
  })
  it('does not draw before it shows anything', () => {
    setup()
    vi.advanceTimersByTime(2000)
    expect(g.drawImage).not.toHaveBeenCalled()
  })
  it('gives the player pose to the player and the other pose to other', () => {
    const { stage } = setup()
    stage.show(view)
    vi.mocked(getSprite).mockClear()
    stage.setPoses({ player: 'kick', other: 'hit' })
    expect(getSprite).toHaveBeenCalledWith('taxcula', 'hit')
    expect(getSprite).toHaveBeenCalledWith('look-1', 'kick')
  })
  it('keeps the poses until the next show', () => {
    const { stage } = setup()
    const posed = () =>
      g.drawImage.mock.calls.some(
        (c) => (c[0] as HTMLCanvasElement).width === 40,
      )
    stage.show(view)
    stage.setPoses({ other: 'hit' })
    g.drawImage.mockClear()
    vi.advanceTimersByTime(520)
    expect(posed()).toBe(true)
    stage.show(view)
    g.drawImage.mockClear()
    vi.advanceTimersByTime(520)
    expect(posed()).toBe(false)
  })
})
