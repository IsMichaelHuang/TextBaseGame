import { face, head, legs } from './parts.ts'
import type { Dot, Shape, SpriteDef } from '../render.ts'

/** The parts of the manager. The nod and shake poses move them. */
export const FAR_ARM: Shape[] = [
  ['limb', 'red', [35, 29, 3.4, 38, 36, 3]],
  ['limb', 'fair', [38, 37, 2.2, 37, 44, 2]],
]
export const LEGS: Shape[] = legs('black', 'black', 46)
/** The blazer and the gold pin. */
export const BLAZER: Shape[] = [
  [
    'polygon',
    'red',
    [12, 27, 20, 23, 30, 23, 36, 27, 38, 40, 35, 48, 14, 48, 11, 40],
    { shade: [3, 1.5] },
  ],
  [
    'polygon',
    'gold',
    [24.5, 24, 28, 24, 28.5, 36, 26.3, 40, 24.5, 36],
    { noLine: true },
  ],
]
/** The clipboard, its paper and the hand that holds it. */
export const CLIPBOARD: Shape[] = [
  ['polygon', 'cardboard', [33, 36, 46, 38, 44, 54, 31, 52]],
  [
    'polygon',
    'paper',
    [35, 39, 44, 40.5, 42.5, 52, 33.5, 50.5],
    { noLine: true },
  ],
  ['ellipse', 'fair', [34.5, 46, 2.6, 2.6]],
]
export const NEAR_ARM: Shape[] = [
  ['limb', 'red', [13.5, 29, 3.8, 11.5, 36, 3.3]],
  ['limb', 'fair', [11.5, 37, 2.4, 12, 44, 2.1]],
  ['ellipse', 'fair', [12.5, 46.5, 2.8, 2.8]],
]
export const HEAD: Shape[] = head('fair')
export const HAIR: Shape[] = [
  ['polygon', 'grey', [16, 14, 16, 7, 20, 6, 20, 14]],
  ['polygon', 'red', [15, 8, 17, 3, 24, 1, 32, 2, 35, 6, 34, 8]],
  ['polygon', 'red', [20, 7, 35, 6.5, 40, 9, 39, 10.6, 24, 9.5]],
]
export const BROW = '#888296'
export const FACE: Dot[] = face('fair', 25, 12, { brow: BROW })
/** Cheeks, dark hair at the side of the head and the hair pin. */
export const HEAD_DOTS: Dot[] = [
  [23, 15, 3, 1, '#b5654a'],
  [29, 15, 3, 1, '#b5654a'],
  [17, 12, 3, 4, '#1b1126'],
  [18, 16, 1, 3, '#1b1126'],
  [19, 19, 4, 1, '#1b1126'],
  [23, 18, 2, 2, '#1b1126'],
  [27, 3, 4, 3, '#f0b42c'],
  [28, 4, 2, 1, '#fffbe8'],
]
export const NAME_TAG: Dot[] = [
  [29, 30, 6, 3, '#fffbe8'],
  [30, 31, 4, 1, '#1b1126'],
]
export const PAPER_LINES: Dot[] = [
  [36, 42, 6, 1, '#b8a488'],
  [36, 45, 6, 1, '#b8a488'],
  [35, 48, 5, 1, '#b8a488'],
]

/** The manager: a red blazer, a clipboard and a coffee mug. */
export const MANAGER: SpriteDef = {
  width: 52,
  shapes: [
    ...FAR_ARM,
    ...LEGS,
    ...BLAZER,
    ...CLIPBOARD,
    ...NEAR_ARM,
    ...HEAD,
    ...HAIR,
  ],
  dots: [...FACE, ...HEAD_DOTS, ...NAME_TAG, ...PAPER_LINES],
}
