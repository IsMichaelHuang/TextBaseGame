import { face, head, legs } from './parts.ts'
import type { SpriteDef } from '../render.ts'

/** The manager: a red blazer, a clipboard and a coffee mug. */
export const MANAGER: SpriteDef = {
  width: 52,
  shapes: [
    // far arm
    ['limb', 'red', [35, 29, 3.4, 38, 36, 3]],
    ['limb', 'fair', [38, 37, 2.2, 37, 44, 2]],
    // legs
    ...legs('black', 'black', 46),
    // blazer and the gold pin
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
    // the clipboard, its paper and the hand that holds it
    ['polygon', 'cardboard', [33, 36, 46, 38, 44, 54, 31, 52]],
    [
      'polygon',
      'paper',
      [35, 39, 44, 40.5, 42.5, 52, 33.5, 50.5],
      { noLine: true },
    ],
    ['ellipse', 'fair', [34.5, 46, 2.6, 2.6]],
    // near arm and hand
    ['limb', 'red', [13.5, 29, 3.8, 11.5, 36, 3.3]],
    ['limb', 'fair', [11.5, 37, 2.4, 12, 44, 2.1]],
    ['ellipse', 'fair', [12.5, 46.5, 2.8, 2.8]],
    // head
    ...head('fair'),
    // hair
    ['polygon', 'grey', [16, 14, 16, 7, 20, 6, 20, 14]],
    ['polygon', 'red', [15, 8, 17, 3, 24, 1, 32, 2, 35, 6, 34, 8]],
    ['polygon', 'red', [20, 7, 35, 6.5, 40, 9, 39, 10.6, 24, 9.5]],
  ],
  dots: [
    ...face('fair', 25, 12, { brow: '#888296' }),
    // cheeks and dark hair at the side of the head
    [23, 15, 3, 1, '#b5654a'],
    [29, 15, 3, 1, '#b5654a'],
    [17, 12, 3, 4, '#1b1126'],
    [18, 16, 1, 3, '#1b1126'],
    [19, 19, 4, 1, '#1b1126'],
    [23, 18, 2, 2, '#1b1126'],
    // pin, name tag and lines on the paper
    [27, 3, 4, 3, '#f0b42c'],
    [28, 4, 2, 1, '#fffbe8'],
    [29, 30, 6, 3, '#fffbe8'],
    [30, 31, 4, 1, '#1b1126'],
    [36, 42, 6, 1, '#b8a488'],
    [36, 45, 6, 1, '#b8a488'],
    [35, 48, 5, 1, '#b8a488'],
  ],
}
