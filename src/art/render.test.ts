import { approvedBitmaps } from '../test/approved-sheet.ts'
import { MATERIALS, OUTLINE, type MaterialId } from './materials.ts'
import {
  renderSprite,
  SPRITE_HEIGHT,
  type Bitmap,
  type Dot,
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
    const colors = new Set(
      renderSprite({ width: 60, shapes, dots: [] }).pixels.filter(Boolean),
    )
    expect(colors.size).toBeLessThanOrEqual(15)
    expect(colors.has(OUTLINE)).toBe(true)
  })

  it('gives the same pixels twice', () => {
    expect(renderSprite(one([circle]))).toEqual(renderSprite(one([circle])))
  })

  it('matches the approved Look 1 in every pixel', () => {
    const approved = approvedBitmaps().get('Look 1')
    const made = renderSprite({
      width: 48,
      shapes: LOOK_1_SHAPES,
      dots: LOOK_1_DOTS,
    })
    expect(made).toEqual(approved)
  })
})

const LOOK_1_SHAPES: Shape[] = [
  ['limb', 'navy', [34, 29, 3, 38, 41, 2.6]],
  ['polygon', 'navy', [25, 44, 32, 44, 32, 65, 27, 65]],
  ['polygon', 'black', [26, 64, 32, 64, 36, 67, 36, 69, 26, 69]],
  ['polygon', 'navy', [16, 44, 25, 44, 23, 65, 17, 65]],
  ['polygon', 'black', [16, 64, 23, 64, 27, 67, 27, 69, 16, 69]],
  ['polygon', 'navy', [14, 27, 20, 23, 30, 23, 35, 27, 33, 47, 15, 47]],
  ['polygon', 'white', [22, 23, 30, 23, 27, 36], { flat: 2 }],
  [
    'polygon',
    'red',
    [25, 25, 28, 25, 28.5, 33, 26.5, 36, 25, 33],
    { noLine: true },
  ],
  ['polygon', 'paper', [33, 34, 45, 35, 43, 50, 32, 48]],
  ['ellipse', 'fair', [39, 44, 2.7, 2.5]],
  ['limb', 'navy', [14.5, 29, 3.4, 12.5, 42, 2.9]],
  ['ellipse', 'fair', [12.5, 46, 2.9, 3]],
  ['polygon', 'fair', [21, 18, 28, 18, 28, 26, 21, 26], { flat: 0 }],
  [
    'polygon',
    'fair',
    [18, 4, 30, 4, 33, 9, 33, 16, 31, 20, 28, 22, 23, 22, 19, 18, 17, 12],
  ],
  ['ellipse', 'fair', [18, 14, 2, 2.6], { noLine: true }],
  [
    'polygon',
    'brown',
    [16, 13, 15, 5, 19, 1, 28, 0, 34, 3, 35, 8, 31, 6, 24, 7, 20, 8, 19, 13],
  ],
]

const LOOK_1_DOTS: Dot[] = [
  [24, 11, 2, 4, '#1b1126'],
  [29, 11, 2, 4, '#1b1126'],
  [24, 12, 1, 1, '#ffffff'],
  [29, 12, 1, 1, '#ffffff'],
  [23, 9, 4, 1, '#1b1126'],
  [29, 9, 3, 1, '#1b1126'],
  [28, 15, 1, 2, '#b5654a'],
  [26, 18, 4, 1, '#b5654a'],
  [36, 37, 6, 1, '#b8a488'],
  [36, 40, 6, 1, '#b8a488'],
  [35, 46, 3, 1, '#b8a488'],
]
