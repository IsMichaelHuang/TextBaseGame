import { MATERIALS, OUTLINE, type MaterialId } from './materials.ts'
import {
  renderSprite,
  SPRITE_HEIGHT,
  type Bitmap,
  type Shape,
  type SpriteDef,
} from './render.ts'

// The sprite is drawn 4 rows lower than the shape numbers say.
const at = (b: Bitmap, x: number, y: number) => b.pixels[y * b.width + x]
const one = (shapes: Shape[]): SpriteDef => ({ width: 30, shapes, dots: [] })

describe('renderSprite', () => {
  const circle: Shape = ['ellipse', 'red', [10, 30, 6, 6]]

  it('makes a frame of 76 rows', () => {
    const bitmap = renderSprite(one([circle]))
    expect([bitmap.width, bitmap.height]).toEqual([30, SPRITE_HEIGHT])
    expect(bitmap.pixels).toHaveLength(30 * SPRITE_HEIGHT)
  })

  it('draws an outline, a light corner and a shadow corner', () => {
    const bitmap = renderSprite(one([circle]))
    expect(at(bitmap, 3, 34)).toBe(OUTLINE)
    expect(at(bitmap, 6, 29)).toBe(MATERIALS.red[2])
    expect(at(bitmap, 13, 36)).toBe(MATERIALS.red[0])
    expect(at(bitmap, 0, 0)).toBeNull()
  })

  it('draws a line where a later shape covers an earlier one', () => {
    const wall: Shape = ['ellipse', 'navy', [20, 30, 14, 14]]
    const dot = (opts: { noLine?: boolean }): Shape =>
      ['ellipse', 'red', [20, 30, 5, 5], opts]
    expect(at(renderSprite(one([wall, dot({})])), 14, 34)).toBe(OUTLINE)
    const bare = renderSprite(one([wall, dot({ noLine: true })]))
    expect(at(bare, 14, 34)).toBe(at(renderSprite(one([wall])), 14, 34))
  })

  it('keeps at most 15 colors and the outline', () => {
    const ids: MaterialId[] = [
      'fair', 'tan', 'deep', 'olive', 'pale', 'brown', 'black', 'blond',
    ]
    const shapes = ids.map((id, i): Shape =>
      ['ellipse', id, [4 + i * 7, 30, 3, 3]])
    // Before the merge, the shapes use more than 15 ramp colors.
    expect(new Set(ids.flatMap((id) => MATERIALS[id])).size).toBeGreaterThan(15)
    const colors = new Set(
      renderSprite({ width: 60, shapes, dots: [] }).pixels.filter(Boolean),
    )
    expect(colors.size).toBeLessThanOrEqual(15)
    expect(colors.has(OUTLINE)).toBe(true)
  })

  it('gives the same pixels twice', () => {
    expect(renderSprite(one([circle]))).toEqual(renderSprite(one([circle])))
  })
})
