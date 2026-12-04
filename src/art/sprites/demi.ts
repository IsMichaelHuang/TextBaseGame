import { face, head, legs } from './parts.ts'
import type { Dot, Shape, SpriteDef } from '../render.ts'

/** The parts of Demi Lovato. The poses move them. */
export const FAR_ARM: Shape[] = [
  ['limb', 'black', [33, 29, 3, 39, 37, 2.8]],
  ['limb', 'black', [39, 37, 2.8, 41, 29, 2.4]],
]
export const LEGS: Shape[] = legs('denim', 'black')
export const JACKET: Shape[] = [
  ['polygon', 'wine', [17, 25, 31, 25, 31, 46, 18, 46]],
  ['polygon', 'black', [14, 27, 20, 23, 23, 24, 24, 46, 15, 47]],
  ['polygon', 'black', [29, 24, 31, 23, 34.5, 27, 33, 46, 30, 46]],
]
export const MIC: Shape[] = [
  ['limb', 'grey', [41, 25, 1.5, 38, 19, 1.5]],
  ['ellipse', 'black', [37.2, 17, 2.9, 2.9]],
  ['ellipse', 'olive', [41.2, 26.5, 2.6, 2.8]],
]
export const NEAR_ARM: Shape[] = [
  ['limb', 'black', [14.5, 29, 3.2, 11, 38, 2.8]],
  ['limb', 'black', [11, 38, 2.8, 15, 44, 2.4]],
  ['ellipse', 'olive', [16.5, 45, 2.5, 2.5]],
]
export const HAIR_BEHIND: Shape[] = [
  [
    'polygon',
    'brown',
    [14, 8, 19, 2, 31, 2, 36, 9, 35, 20, 30, 22, 18, 22, 14, 20],
  ],
]
export const HEAD: Shape[] = head('olive')
export const HAIR_FRONT: Shape[] = [
  [
    'polygon',
    'brown',
    [
      15, 20, 14, 8, 18, 1, 26, -1, 33, 2, 36, 8, 35, 17, 33, 11,
      31, 7, 27, 5, 22, 10, 20, 14, 20, 20,
    ],
  ],
]
export const FACE: Dot[] = face('olive', 25, 12, { grin: true })
/** Eyebrow marks, an earring and small shines. */
export const BROWS: Dot[] = [
  [23, 10, 1, 2, '#1b1126'],
  [31, 10, 1, 1, '#1b1126'],
]
export const EARRING: Dot[] = [
  [18, 17, 1, 3, '#f0b42c'],
  [36, 16, 1, 1, '#bcb8c4'],
]
/** Jacket edges and a belt buckle. */
export const EDGES: Dot[] = [
  [17, 30, 1, 10, '#bcb8c4'],
  [23, 28, 1, 12, '#bcb8c4'],
  [24, 45, 4, 1, '#f0b42c'],
]

/** Demi Lovato: a black jacket, jeans and a microphone. */
export const DEMI: SpriteDef = {
  width: 54,
  shapes: [
    ...FAR_ARM,
    ...LEGS,
    ...JACKET,
    ...MIC,
    ...NEAR_ARM,
    ...HAIR_BEHIND,
    ...HEAD,
    ...HAIR_FRONT,
  ],
  dots: [...FACE, ...BROWS, ...EARRING, ...EDGES],
}
