import { face, head, legs } from './parts.ts'
import type { SpriteDef } from '../render.ts'

/** Demi Lovato: a black jacket, jeans and a microphone. */
export const DEMI: SpriteDef = {
  width: 54,
  shapes: [
    // far arm
    ['limb', 'black', [33, 29, 3, 39, 37, 2.8]],
    ['limb', 'black', [39, 37, 2.8, 41, 29, 2.4]],
    // legs
    ...legs('denim', 'black'),
    // shirt and the two sides of the jacket
    ['polygon', 'wine', [17, 25, 31, 25, 31, 46, 18, 46]],
    ['polygon', 'black', [14, 27, 20, 23, 23, 24, 24, 46, 15, 47]],
    ['polygon', 'black', [29, 24, 31, 23, 34.5, 27, 33, 46, 30, 46]],
    // the microphone and its hand
    ['limb', 'grey', [41, 25, 1.5, 38, 19, 1.5]],
    ['ellipse', 'black', [37.2, 17, 2.9, 2.9]],
    ['ellipse', 'olive', [41.2, 26.5, 2.6, 2.8]],
    // near arm and hand
    ['limb', 'black', [14.5, 29, 3.2, 11, 38, 2.8]],
    ['limb', 'black', [11, 38, 2.8, 15, 44, 2.4]],
    ['ellipse', 'olive', [16.5, 45, 2.5, 2.5]],
    // hair behind the head
    [
      'polygon',
      'brown',
      [14, 8, 19, 2, 31, 2, 36, 9, 35, 20, 30, 22, 18, 22, 14, 20],
    ],
    // head
    ...head('olive'),
    // hair in front
    [
      'polygon',
      'brown',
      [
        15, 20, 14, 8, 18, 1, 26, -1, 33, 2, 36, 8, 35, 17, 33, 11,
        31, 7, 27, 5, 22, 10, 20, 14, 20, 20,
      ],
    ],
  ],
  dots: [
    ...face('olive', 25, 12, { grin: true }),
    // eyebrow marks, an earring and small shines
    [23, 10, 1, 2, '#1b1126'],
    [31, 10, 1, 1, '#1b1126'],
    [18, 17, 1, 3, '#f0b42c'],
    [36, 16, 1, 1, '#bcb8c4'],
    // jacket edges and a belt buckle
    [17, 30, 1, 10, '#bcb8c4'],
    [23, 28, 1, 12, '#bcb8c4'],
    [24, 45, 4, 1, '#f0b42c'],
  ],
}
