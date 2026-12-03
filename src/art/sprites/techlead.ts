import { face, head, legs } from './parts.ts'
import type { SpriteDef } from '../render.ts'

/** TechLead: a hoodie, a laptop and a coffee cup. */
export const TECHLEAD: SpriteDef = {
  width: 56,
  shapes: [
    // far arm
    ['limb', 'charcoal', [34, 29, 3.2, 39, 38, 3]],
    ['limb', 'charcoal', [39, 38, 3, 43, 31, 2.6]],
    // legs
    ...legs('khaki', 'brown'),
    // hoodie, shirt and hood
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
    // the cup and the hand that holds it
    ['polygon', 'white', [42, 23, 49, 23, 48, 31, 43, 31]],
    [
      'polygon',
      'white',
      [48.5, 24.5, 51.5, 24.5, 51.5, 29, 48.5, 29],
      { flat: 1 },
    ],
    ['ellipse', 'fair', [43.5, 29.5, 2.6, 2.8]],
    // near arm, the laptop and its hand
    ['limb', 'charcoal', [14.5, 29, 3.4, 12, 39, 3]],
    ['polygon', 'cardboard', [3, 40, 21, 40, 21, 53, 3, 53]],
    ['ellipse', 'fair', [12, 41.5, 2.8, 2.6]],
    // head
    ...head('fair'),
    // hair
    [
      'polygon',
      'black',
      [
        16, 13, 15, 6, 17, 2, 20, 3, 22, 0, 25, 2, 29, -1, 30, 2,
        34, 2, 35, 9, 32, 7, 30, 9, 27, 6, 24, 9, 22, 7, 20, 10, 19, 14,
      ],
    ],
  ],
  dots: [
    ...face('fair'),
    // freckles
    [24, 19, 1, 1, '#b5654a'],
    [27, 20, 1, 1, '#b5654a'],
    [30, 20, 1, 1, '#b5654a'],
    [22, 18, 1, 1, '#b5654a'],
    // the logo on the laptop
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
    // a patch and the steam of the cup
    [28, 56, 3, 3, '#9a96b8'],
    [44, 20, 1, 2, '#d8d6e8'],
    [46, 19, 1, 2, '#d8d6e8'],
  ],
}
