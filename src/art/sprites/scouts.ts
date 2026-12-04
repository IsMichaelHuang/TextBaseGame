import type { MaterialId } from '../materials.ts'
import type { Dot, Shape, SpriteDef } from '../render.ts'
import { face, head } from './parts.ts'

export type ScoutId = 'scout-leader' | 'scout' | 'sarah'

type Look = 'leader' | 'scout' | 'sarah'

/** The arms. Sarah has no book. The others hold one. */
function arms(look: Look, skin: MaterialId): Shape[] {
  if (look === 'sarah') {
    return [
      ['limb', skin, [16.5, 45, 2.3, 13, 51, 2]],
      ['limb', skin, [13, 51, 2, 18, 53, 2]],
    ]
  }
  const book = look === 'leader' ? 'red' : 'purple'
  return [
    ['polygon', book, [30, 44, 42, 45, 42, 54, 30, 53]],
    ['ellipse', skin, [33, 52.5, 2.1, 2.1]],
    ['limb', skin, [16.5, 45, 2.3, 14, 53, 2]],
    ['ellipse', skin, [14, 55, 2.1, 2.1]],
  ]
}

/** Braids for the leader, buns for the scout, long hair for Sarah. */
function sideHair(look: Look, hair: MaterialId): Shape[] {
  if (look === 'leader') {
    return [
      ['limb', hair, [16, 36, 2.6, 13, 44, 1.8]],
      ['limb', hair, [33, 37, 2.2, 34.5, 43, 1.5]],
    ]
  }
  if (look === 'scout') {
    return [
      ['ellipse', hair, [14, 28, 4.4, 4.4]],
      ['ellipse', hair, [34, 27, 4, 4]],
    ]
  }
  return [['polygon', hair, [16, 26, 33, 26, 35, 45, 14, 46]]]
}

const SARAH_FACE: Dot[] = [
  [23, 28, 1, 1, '#1b1126'],
  [24, 29, 3, 1, '#1b1126'],
  [29, 29, 2, 1, '#1b1126'],
  [31, 28, 1, 1, '#1b1126'],
  [26, 37, 4, 1, '#1b1126'],
]
const BOOK_LINES: Dot[] = [
  [33, 47, 6, 1, '#fff08a'],
  [34, 49, 2, 2, '#f0b42c'],
  [37, 49, 2, 2, '#f0b42c'],
]
// Four badges on the vest and a pin on the beret.
const BADGES: Dot[] = [
  [18, 46, 2, 2, '#f0b42c'],
  [21, 46, 2, 2, '#c9283c'],
  [18, 49, 2, 2, '#c9283c'],
  [21, 49, 2, 2, '#f0b42c'],
  [18, 20, 2, 2, '#f0b42c'],
]

function scout(
  look: Look,
  skin: MaterialId,
  hair: MaterialId,
): SpriteDef {
  return {
    width: 48,
    shapes: [
      // far arm
      ['limb', skin, [32, 46, 2.2, 36, 50, 2]],
      // legs and shoes
      ['polygon', skin, [26, 58, 30, 58, 30, 66, 27, 66]],
      ['polygon', 'brown', [26, 65, 30, 65, 34, 67.5, 34, 69, 26, 69]],
      ['polygon', skin, [19, 58, 24, 58, 23, 66, 20, 66]],
      ['polygon', 'brown', [19, 65, 23, 65, 27, 67.5, 27, 69, 19, 69]],
      // skirt, shirt and vest
      ['polygon', 'khaki', [18, 53, 31, 53, 34, 61, 15, 61]],
      [
        'polygon',
        'white',
        [17, 43, 21, 41, 29, 41, 32, 43, 32, 55, 17, 55],
      ],
      ['polygon', 'green', [17, 43, 21, 41, 24, 42, 24, 55, 17, 55]],
      ['polygon', 'green', [28, 41, 32, 43, 32, 55, 28, 55]],
      // near arm, and the book
      ...arms(look, skin),
      // hair at the sides
      ...sideHair(look, hair),
      // head
      ...head(skin, 25, 31),
      // hair on top
      [
        'polygon',
        hair,
        [
          16, 33, 16, 25, 20, 21, 29, 20, 34, 24, 34, 29,
          29, 26, 24, 28, 21, 27, 19, 33,
        ],
      ],
      // beret
      [
        'polygon',
        'green',
        [14, 25, 16, 20, 24, 17, 33, 19, 35, 23, 28, 22.5, 20, 24],
      ],
    ],
    dots: [
      ...face(skin, 25, 31, { grin: look !== 'sarah' }),
      ...(look === 'sarah' ? SARAH_FACE : BOOK_LINES),
      ...BADGES,
    ],
  }
}

export const SCOUTS: Record<ScoutId, SpriteDef> = {
  'scout-leader': scout('leader', 'fair', 'brown'),
  scout: scout('scout', 'deep', 'black'),
  sarah: scout('sarah', 'tan', 'ginger'),
}
