import { head, legs } from './parts.ts'
import type { Dot, Shape, SpriteDef } from '../render.ts'

/** The parts of the officer. The angry pose moves them. */
export const FAR_ARM: Shape[] = [
  ['limb', 'blue', [36, 29, 3.4, 39, 42, 3]],
  ['ellipse', 'fair', [39, 45.5, 3, 3]],
]
export const LEGS: Shape[] = legs('navy', 'black', 46)
/** The uniform, the collar, the belt and the holster. */
export const UNIFORM: Shape[] = [
  [
    'polygon',
    'blue',
    [12, 27, 20, 23, 30, 23, 37, 27, 38, 40, 36, 48, 13, 48, 11, 40],
    { shade: [3, 1.5] },
  ],
  [
    'polygon',
    'black',
    [23.5, 24, 27.5, 24, 28, 36, 25.5, 39, 23.5, 36],
    { noLine: true },
  ],
  ['polygon', 'black', [12, 46, 37, 46, 37, 49.5, 12, 49.5]],
  ['polygon', 'brown', [11, 48, 17, 48, 16.5, 57, 12, 57]],
]
export const NEAR_ARM: Shape[] = [
  ['limb', 'blue', [13.5, 29, 3.8, 8.5, 38, 3.3]],
  ['limb', 'blue', [8.5, 38, 3.3, 12, 45, 2.8]],
  ['ellipse', 'fair', [13.5, 47, 2.9, 2.8]],
]
export const HEAD: Shape[] = head('fair')
/** The cap: strap, crown and peak. */
export const CAP: Shape[] = [
  ['polygon', 'brown', [17, 8, 19, 8, 20, 13, 17, 12], { noLine: true }],
  ['polygon', 'navy', [14, 7, 16, 2, 23, -1, 32, 0, 38, 5, 35, 9, 16, 9]],
  ['polygon', 'black', [18, 8, 34, 8, 39, 11, 38, 12.6, 22, 11]],
]
/** Sunglasses, mustache and nose. */
export const GLASSES: Dot[] = [
  [23, 12, 5, 3, '#1b1126'],
  [29, 12, 5, 3, '#1b1126'],
  [28, 12, 1, 1, '#1b1126'],
  [24, 12, 2, 1, '#5278c4'],
  [30, 12, 2, 1, '#5278c4'],
  [24, 17, 8, 2, '#3d221f'],
  [23, 18, 1, 1, '#3d221f'],
  [32, 18, 1, 1, '#3d221f'],
  [28, 16, 1, 1, '#b5654a'],
]
export const MOUTH: Dot[] = [[26, 20, 4, 1, '#b5654a']]
export const CAP_BADGE: Dot[] = [
  [27, 3, 3, 3, '#f0b42c'],
  [28, 2, 1, 5, '#f0b42c'],
  [28, 4, 1, 1, '#fff08a'],
]
/** The chest badge, the belt buckle and a stripe on the arm. */
export const BADGES: Dot[] = [
  [30, 29, 4, 4, '#f0b42c'],
  [31, 33, 2, 1, '#f0b42c'],
  [31, 30, 1, 1, '#fff08a'],
  [23, 47, 4, 2, '#f0b42c'],
  [16, 30, 4, 1, '#5278c4'],
]

/** The officer: a blue uniform, a cap, a badge and a baton. */
export const OFFICER: SpriteDef = {
  width: 50,
  shapes: [
    ...FAR_ARM,
    ...LEGS,
    ...UNIFORM,
    ...NEAR_ARM,
    ...HEAD,
    ...CAP,
  ],
  dots: [...GLASSES, ...MOUTH, ...CAP_BADGE, ...BADGES],
}
