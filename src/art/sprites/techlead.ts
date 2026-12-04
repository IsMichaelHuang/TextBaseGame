import { face, head, legs } from './parts.ts'
import type { Dot, Shape, SpriteDef } from '../render.ts'

/** The parts of TechLead. The hit pose moves them. */
export const FAR_ARM: Shape[] = [
  ['limb', 'charcoal', [34, 29, 3.2, 39, 38, 3]],
  ['limb', 'charcoal', [39, 38, 3, 43, 31, 2.6]],
]
export const LEGS: Shape[] = legs('khaki', 'brown')
export const HOODIE: Shape[] = [
  [
    'polygon',
    'charcoal',
    [14, 27, 20, 23, 30, 23, 35, 27, 34, 48, 14, 48],
  ],
  ['polygon', 'white', [22, 24, 29, 24, 29, 46, 23, 46], { noLine: true }],
  [
    'polygon',
    'charcoal',
    [16, 24, 21, 21, 30, 21, 33, 25, 29, 27, 22, 27],
  ],
]
export const CUP: Shape[] = [
  ['polygon', 'white', [42, 23, 49, 23, 48, 31, 43, 31]],
  [
    'polygon',
    'white',
    [48.5, 24.5, 51.5, 24.5, 51.5, 29, 48.5, 29],
    { flat: 1 },
  ],
  ['ellipse', 'fair', [43.5, 29.5, 2.6, 2.8]],
]
export const NEAR_ARM: Shape[] = [
  ['limb', 'charcoal', [14.5, 29, 3.4, 12, 39, 3]],
]
export const LAPTOP: Shape[] = [
  ['polygon', 'cardboard', [3, 40, 21, 40, 21, 53, 3, 53]],
  ['ellipse', 'fair', [12, 41.5, 2.8, 2.6]],
]
export const HEAD: Shape[] = head('fair')
export const HAIR: Shape[] = [
  [
    'polygon',
    'black',
    [
      16, 13, 15, 6, 17, 2, 20, 3, 22, 0, 25, 2, 29, -1, 30, 2,
      34, 2, 35, 9, 32, 7, 30, 9, 27, 6, 24, 9, 22, 7, 20, 10, 19, 14,
    ],
  ],
]
export const FACE: Dot[] = face('fair')
export const FRECKLES: Dot[] = [
  [24, 19, 1, 1, '#b5654a'],
  [27, 20, 1, 1, '#b5654a'],
  [30, 20, 1, 1, '#b5654a'],
  [22, 18, 1, 1, '#b5654a'],
]
/** The "EX-" sign on the laptop. */
export const LOGO: Dot[] = [
  [6, 45, 3, 1, '#1b1126'],
  [6, 45, 1, 6, '#1b1126'],
  [6, 47, 2, 1, '#1b1126'],
  [6, 50, 3, 1, '#1b1126'],
  [11, 45, 1, 2, '#1b1126'],
  [13, 45, 1, 2, '#1b1126'],
  [12, 47, 1, 2, '#1b1126'],
  [11, 49, 1, 2, '#1b1126'],
  [13, 49, 1, 2, '#1b1126'],
  [16, 47, 3, 1, '#1b1126'],
]
export const PATCH: Dot[] = [[28, 56, 3, 3, '#9a96b8']]
export const STEAM: Dot[] = [
  [44, 20, 1, 2, '#d8d6e8'],
  [46, 19, 1, 2, '#d8d6e8'],
]

/** TechLead: a hoodie, a laptop and a coffee cup. */
export const TECHLEAD: SpriteDef = {
  width: 56,
  shapes: [
    ...FAR_ARM,
    ...LEGS,
    ...HOODIE,
    ...CUP,
    ...NEAR_ARM,
    ...LAPTOP,
    ...HEAD,
    ...HAIR,
  ],
  dots: [...FACE, ...FRECKLES, ...LOGO, ...PATCH, ...STEAM],
}
