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

const scouts: View = {
  scene: 'cookie-table',
  actors: [
    { who: 'extra', sprite: 'sarah', x: 24, flip: false },
    { who: 'other', sprite: 'scout-leader', x: 104, flip: false },
    { who: 'player', sprite: 'look-1', x: 190, flip: true },
  ],
}
/** The offset of each body, in drawing order. A body starts at row 0. */
const bodyOffsets = () =>
  g.drawImage.mock.calls.filter((c) => c.length === 9 && c[2] === 0)
    .map((c) => c[6] as number)

function setup(on = true) {
  const listeners: ((on: boolean) => void)[] = []
  const motion: Motion = {
    on,
    toggle() {},
    onChange: (l) => void listeners.push(l),
  }
  const canvas = document.createElement('canvas')
  return {
    motion,
    listeners,
    canvas,
    stage: createStage(canvas, motion),
  }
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
  it('gives no pose to an extra', () => {
    const { stage } = setup()
    stage.show(scouts)
    vi.mocked(getSprite).mockClear()
    stage.setPoses({ player: 'kick', other: 'hit' })
    expect(getSprite).not.toHaveBeenCalledWith('sarah', expect.anything())
    expect(getSprite).toHaveBeenCalledWith('scout-leader', 'hit')
    expect(getSprite).toHaveBeenCalledWith('look-1', 'kick')
  })
  it('stands everyone at offset 0 with motion off', () => {
    const { stage } = setup(false)
    stage.show(view)
    expect(bodyOffsets()).toEqual([0, 0])
  })
  it('breathes: offsets flip on each tick, opposite for the two', () => {
    const { stage } = setup()
    stage.show(view)
    expect(bodyOffsets()).toEqual([0, 1])
    g.drawImage.mockClear()
    vi.advanceTimersByTime(519)
    expect(g.drawImage).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(bodyOffsets()).toEqual([1, 0])
    g.drawImage.mockClear()
    vi.advanceTimersByTime(520)
    expect(bodyOffsets()).toEqual([0, 1])
  })
  it('draws at once when motion changes, if it shows something', () => {
    const { stage, listeners } = setup()
    listeners[0](false)
    expect(g.drawImage).not.toHaveBeenCalled()
    stage.show(view)
    g.drawImage.mockClear()
    listeners[0](false)
    expect(g.drawImage).toHaveBeenCalled()
  })
  it('draws all shadows before any person', () => {
    const { stage } = setup()
    g.fillRect.mockClear()
    stage.show(view)
    const shadows = g.fillRect.mock.calls
      .map((c, i) => [c, g.fillRect.mock.invocationCallOrder[i]] as const)
      .filter(([c]) => c[0] === 10 && c[1] === 71)
      .map(([, order]) => order)
    const firstSprite = g.drawImage.mock.invocationCallOrder[1]
    expect(shadows).toHaveLength(2)
    expect(Math.max(...shadows)).toBeLessThan(firstSprite)
  })
})
