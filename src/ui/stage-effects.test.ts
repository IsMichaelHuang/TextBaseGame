// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { View } from '../art/staging.ts'
import { newGame } from '../story/engine.ts'
import type { GameState } from '../story/types.ts'
import type { Motion } from './motion.ts'
import { createStage } from './stage.ts'

// The standing person is 48 wide. A taxcula is 40, a demi is 52.
vi.mock('../art/sprites/index.ts', () => ({
  getSprite: vi.fn((id: string, pose?: string) => ({
    width: id === 'demi' ? 52 : pose ? 40 : 48,
    height: 76,
    pixels: [],
  })),
}))

const person = { who: 'player', sprite: 'look-1', x: 184, flip: true } as const
const viewOf = (scene: View['scene'], sprite = 'taxcula'): View => ({
  scene,
  actors: [
    { who: 'other', sprite: sprite as 'taxcula', x: 94, flip: false },
    person,
  ],
})
const alley = viewOf('tax-alley')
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
const game = (boxes = 0): GameState => ({
  ...newGame({
    name: 'Ann', gender: 'female', ethnicity: 'Asian', likable: true, look: 1,
  }),
  cart: { boxes, favorites: 0 },
})
/** The fill calls of a size, such as a box of 12 by 10. */
const rects = (w: number, h: number) =>
  g.fillRect.mock.calls.filter((c) => c[2] === w && c[3] === h)
/** The canvas that each body was drawn from, in drawing order. */
const bodies = () =>
  g.drawImage.mock.calls.filter((c) => c.length === 9 && c[2] === 0)
    .map((c) => c[0] as HTMLCanvasElement)
/** Widths of the people on the last frame. */
const widths = () => bodies().map((c) => c.width)

function setup(on = true) {
  const listeners: ((on: boolean) => void)[] = []
  const motion: Motion = {
    on,
    toggle() {},
    onChange: (l) => void listeners.push(l),
  }
  const stage = createStage(document.createElement('canvas'), motion)
  const off = () => {
    motion.on = false
    listeners.forEach((l) => l(false))
  }
  return { stage, off }
}

// A stage has no end, so that each test removes its own listener.
const listening: [string, EventListenerOrEventListenerObject][] = []

beforeEach(() => {
  vi.useFakeTimers()
  const add = document.addEventListener.bind(document)
  vi.spyOn(document, 'addEventListener').mockImplementation((t, l, o) => {
    listening.push([t, l])
    add(t, l, o)
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    g as unknown as CanvasRenderingContext2D,
  )
  Object.values(g).forEach((f) => typeof f === 'function' && f.mockClear?.())
  hide(false)
})
afterEach(() => {
  listening.splice(0).forEach(([t, l]) => document.removeEventListener(t, l))
  vi.useRealTimers()
  vi.restoreAllMocks()
})

// The breathing timer is the only timer left when no effect runs.
const idle = () => expect(vi.getTimerCount()).toBe(1)

describe('the animation loop', () => {
  it('runs while an effect runs and stops after the last one', () => {
    const { stage } = setup()
    stage.show(alley)
    idle()
    stage.cue('hit', game())
    expect(vi.getTimerCount()).toBe(2)
    vi.advanceTimersByTime(200)
    expect(vi.getTimerCount()).toBe(2)
    vi.advanceTimersByTime(300)
    idle()
  })

  it('stops in a hidden tab and goes on when the tab shows again', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.cue('hit', game())
    hide(true)
    vi.advanceTimersByTime(40)
    idle()
    g.drawImage.mockClear()
    vi.advanceTimersByTime(100)
    expect(g.drawImage).not.toHaveBeenCalled()
    hide(false)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(vi.getTimerCount()).toBe(2)
    vi.advanceTimersByTime(400)
    idle()
  })

  it('ends a running effect at once when motion goes off', () => {
    const { stage, off } = setup()
    stage.show(alley)
    stage.cue('coins', game())
    vi.advanceTimersByTime(100)
    expect(rects(6, 6).length).toBeGreaterThan(0)
    off()
    g.fillRect.mockClear()
    vi.advanceTimersByTime(100)
    expect(g.fillRect.mock.calls.filter((c) => c[3] === 6 && c[2] <= 6))
      .toEqual([])
    idle()
  })

  it('starts nothing with motion off, except the end states', () => {
    const { stage } = setup(false)
    stage.show(alley)
    stage.cue('hit', game())
    stage.cue('coins', game())
    idle()
    stage.cue('jail', game())
    expect(rects(10, 180)).toHaveLength(5)
    stage.cue('cookie', game(3))
    expect(rects(12, 10)).toHaveLength(3)
    idle()
  })
})

describe('the wipe', () => {
  const cells = () => rects(20, 20).length

  it('has none on the first scene or with motion off', () => {
    const { stage } = setup()
    stage.show(alley)
    expect(cells()).toBe(0)
    const still = setup(false)
    still.stage.show(alley)
    still.stage.show(viewOf('crossroads'))
    expect(cells()).toBe(0)
  })

  it('covers the old picture and opens on the new one', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.show(viewOf('downtown', 'demi'))
    vi.advanceTimersByTime(100)
    expect(cells()).toBeGreaterThan(0)
    g.drawImage.mockClear()
    vi.advanceTimersByTime(600)
    idle()
    stage.cue('hit', game()) // forces one more frame
    expect(widths()).toContain(52)
  })

  it('goes on with the newest view when show runs again', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.show(viewOf('downtown', 'demi'))
    vi.advanceTimersByTime(100)
    stage.show(viewOf('crossroads', 'taxcula'))
    vi.advanceTimersByTime(700)
    idle()
    g.drawImage.mockClear()
    vi.advanceTimersByTime(520)
    expect(widths()).not.toContain(52)
    expect(widths()).toContain(48)
  })

  it('takes a pose and a cue for the new view', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.show(viewOf('downtown', 'demi'))
    stage.setPoses({ other: 'hit' })
    stage.cue('cookie', game(2))
    vi.advanceTimersByTime(900)
    idle()
    g.fillRect.mockClear()
    stage.setPoses({ other: 'hit' })
    expect(rects(12, 10)).toHaveLength(2)
  })
})

describe('the flash and the pile', () => {
  it('flashes only the other person, and only on a hit', () => {
    const { stage } = setup()
    stage.show(alley)
    const [otherBefore, playerBefore] = bodies().slice(-2)
    g.drawImage.mockClear()
    stage.cue('hurt', game())
    expect(bodies()[0]).toBe(otherBefore)
    vi.advanceTimersByTime(600)
    g.drawImage.mockClear()
    stage.cue('hit', game())
    const [other, player] = bodies().slice(0, 2)
    expect(other).not.toBe(otherBefore)
    expect(player).toBe(playerBefore)
    vi.advanceTimersByTime(200)
    g.drawImage.mockClear()
    stage.setPoses({})
    expect(bodies()[0]).toBe(otherBefore)
  })

  it('shows the boxes of the state, up to 12', () => {
    const { stage } = setup(false)
    stage.show(viewOf('cookie-table'))
    for (const [boxes, shown] of [[1, 1], [5, 5], [12, 12], [30, 12]]) {
      g.fillRect.mockClear()
      stage.cue('cookie', game(boxes))
      expect(rects(12, 10)).toHaveLength(shown)
    }
  })

  it('keeps the pile on the same scene and drops it on a new one', () => {
    const { stage } = setup(false)
    stage.show(viewOf('cookie-table'))
    stage.cue('cookie', game(4))
    g.fillRect.mockClear()
    stage.show(viewOf('cookie-table'))
    expect(rects(12, 10)).toHaveLength(4)
    g.fillRect.mockClear()
    stage.show(viewOf('restaurant'))
    expect(rects(12, 10)).toHaveLength(0)
  })

  it('shows 12 boxes after 12 fast purchases, and the loop ends', () => {
    const { stage } = setup()
    stage.show(viewOf('cookie-table'))
    for (let n = 1; n <= 12; n++) {
      stage.cue('cookie', game(n))
      vi.advanceTimersByTime(30)
    }
    vi.advanceTimersByTime(1000)
    idle()
    g.fillRect.mockClear()
    stage.setPoses({})
    expect(rects(12, 10)).toHaveLength(12)
  })

  it('drops a new box in about 250 ms', () => {
    const { stage } = setup()
    stage.show(viewOf('cookie-table'))
    stage.cue('cookie', game(1))
    vi.advanceTimersByTime(100)
    expect(vi.getTimerCount()).toBe(2)
    vi.advanceTimersByTime(300)
    idle()
  })
})

describe('the rest', () => {
  it('holds a person with a pose still and in one piece', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.setPoses({ other: 'hit', player: 'kick' })
    g.drawImage.mockClear()
    vi.advanceTimersByTime(1040)
    expect(bodies()).toEqual([])
  })

  it('flips with the standing width, so that a pose does not jump', () => {
    const { stage } = setup()
    stage.show(alley)
    g.translate.mockClear()
    stage.setPoses({ player: 'kick' }) // a pose is 40 wide, standing is 48
    expect(g.translate).toHaveBeenCalledWith(184 + 48, 86)
  })

  it('drops the bars with a shake and holds them until the next scene', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.cue('jail', game())
    vi.advanceTimersByTime(100)
    expect(rects(10, 180).length).toBeGreaterThan(0)
    vi.advanceTimersByTime(1000)
    idle()
    g.fillRect.mockClear()
    stage.setPoses({})
    expect(rects(10, 180)).toHaveLength(5)
    stage.show(viewOf('restaurant'))
    vi.advanceTimersByTime(700)
    g.fillRect.mockClear()
    stage.setPoses({})
    expect(rects(10, 180)).toHaveLength(0)
  })

  it('turns gray in steps and stays gray', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.cue('rejected', game())
    vi.advanceTimersByTime(1000)
    idle()
    g.fillRect.mockClear()
    stage.setPoses({})
    expect(rects(320, 180)).toHaveLength(1)
    stage.show(viewOf('restaurant'))
    vi.advanceTimersByTime(700)
    g.fillRect.mockClear()
    stage.setPoses({})
    expect(rects(320, 180)).toHaveLength(0)
  })

  it('throws coins to the corner, and then they are gone', () => {
    const { stage } = setup()
    stage.show(alley)
    stage.cue('coins', game())
    vi.advanceTimersByTime(200)
    expect(rects(6, 6).length).toBeGreaterThan(0)
    vi.advanceTimersByTime(1000)
    idle()
  })

  it('lets the confetti go on across the wipe to the party', () => {
    const { stage } = setup()
    stage.show(viewOf('restaurant'))
    stage.cue('hired', game())
    vi.advanceTimersByTime(1000)
    stage.show(viewOf('hired'))
    expect(vi.getTimerCount()).toBe(2)
    vi.advanceTimersByTime(9000)
    idle()
  })
})
