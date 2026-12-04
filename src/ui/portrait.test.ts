// @vitest-environment jsdom
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { SPRITES, type SpriteId } from '../art/sprites/index.ts'
import { portrait, portraitBitmap, PORTRAIT_SIZE } from './portrait.ts'

const IDS = Object.keys(SPRITES) as SpriteId[]
/** Below this row, hair and collars may reach the side of the crop. */
const HEAD_ROWS = 14
const REACH: Partial<Record<SpriteId, number>> = {
  'look-4': 11, // a long ponytail
  taxcula: 6, // the tips of the cape collar
  scout: 8, // the hair puffs are wider than the window
  manager: 10, // the cap peak ends at the edge
}

const at = (id: SpriteId, x: number, y: number) =>
  portraitBitmap(id).pixels[y * PORTRAIT_SIZE + x]
const rowIsEmpty = (id: SpriteId, y: number) =>
  Array.from({ length: PORTRAIT_SIZE }, (_, x) => at(id, x, y)).every((p) => !p)

// jsdom has no 2D context. A canvas stays empty without one.
beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

describe('portrait', () => {
  it('covers all 14 people', () => {
    expect(IDS).toHaveLength(14)
  })

  it.each(IDS)('%s: the top edge is empty and the head has a hat', (id) => {
    expect(rowIsEmpty(id, 0)).toBe(true)
    expect(rowIsEmpty(id, 1)).toBe(false)
  })

  it.each(IDS)('%s: the side edges are empty above the chin', (id) => {
    for (let y = 0; y < (REACH[id] ?? HEAD_ROWS); y++) {
      expect(at(id, 0, y), `left, row ${y}`).toBeNull()
      expect(at(id, PORTRAIT_SIZE - 1, y), `right, row ${y}`).toBeNull()
    }
  })

  it.each(IDS)('%s: the head sits in the middle', (id) => {
    const xs: number[] = []
    for (let y = 1; y < HEAD_ROWS; y++)
      for (let x = 0; x < PORTRAIT_SIZE; x++) if (at(id, x, y)) xs.push(x)
    const middle = (Math.min(...xs) + Math.max(...xs)) / 2
    expect(Math.abs(middle - (PORTRAIT_SIZE - 1) / 2)).toBeLessThanOrEqual(4)
  })

  it('returns a canvas of 28 by 28 and keeps it', () => {
    const c = portrait('look-1')
    expect([c.width, c.height]).toEqual([28, 28])
    expect(portrait('look-1')).toBe(c)
  })
})
