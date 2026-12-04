import type { Dot, Shape, SpriteDef } from '../render.ts'

/** The parts of Count Taxcula. The hit pose moves them. */
export const CAPE: Shape[] = [
  ['polygon', 'cape', [16, 27, 42, 27, 52, 69, 6, 69], { shade: [4, 1] }],
  [
    'polygon',
    'red',
    [20, 29, 38, 29, 45, 69, 13, 69],
    { shade: [6, 0], noLine: true },
  ],
]
export const COLLAR: Shape[] = [
  ['polygon', 'cape', [21, 30, 9, 7, 25, 20]],
  ['polygon', 'red', [21, 27, 13, 12, 24, 21], { noLine: true }],
  ['polygon', 'cape', [37, 30, 50, 7, 33, 20]],
  ['polygon', 'red', [37, 27, 46, 12, 34, 21], { noLine: true }],
]
export const LEGS: Shape[] = [
  ['polygon', 'black', [30, 46, 37, 46, 36, 67, 31, 67]],
  ['polygon', 'black', [30, 65, 36, 65, 41, 68, 41, 70, 30, 70]],
  ['polygon', 'black', [21, 46, 30, 46, 27, 67, 22, 67]],
  ['polygon', 'black', [21, 65, 27, 65, 32, 68, 32, 70, 21, 70]],
]
export const COAT: Shape[] = [
  ['polygon', 'charcoal', [19, 28, 39, 28, 37, 49, 21, 49]],
  ['polygon', 'white', [24, 27, 35, 27, 30, 40], { flat: 2 }],
  [
    'polygon',
    'red',
    [26, 28, 29.5, 30, 33, 28, 33, 33, 29.5, 31, 26, 33],
    { noLine: true },
  ],
]
export const LEFT_ARM: Shape[] = [
  ['limb', 'cape', [18, 31, 3.6, 14, 42, 3.2]],
  ['limb', 'cape', [14, 42, 3.2, 20, 47, 2.6]],
]
export const LEDGER: Shape[] = [
  ['polygon', 'paper', [19, 38, 30, 40, 29, 55, 18, 53]],
  ['ellipse', 'pale', [20.5, 48, 2.6, 2.6]],
]
export const RIGHT_ARM: Shape[] = [
  ['limb', 'cape', [39, 31, 3.6, 48, 39, 3.2]],
  ['limb', 'cape', [48, 39, 3.2, 51, 30, 2.6]],
]
export const CLAW: Shape[] = [
  ['limb', 'pale', [50, 26, 1.2, 47, 20, 0.8]],
  ['limb', 'pale', [51, 25, 1.2, 51.5, 18, 0.8], { noLine: true }],
  ['limb', 'pale', [53, 26, 1.2, 56, 20, 0.8], { noLine: true }],
  ['ellipse', 'pale', [51.5, 27, 3, 3], { noLine: true }],
]
export const HEAD: Shape[] = [
  ['polygon', 'pale', [22, 18, 16, 7, 24, 11]],
  [
    'polygon',
    'pale',
    [21, 6, 35, 6, 38, 10, 38, 16, 36, 21, 32, 25, 28, 25, 24, 21, 21, 14],
  ],
  [
    'polygon',
    'black',
    [
      20, 14, 20, 6, 25, 2, 34, 2, 39, 6, 39, 13, 36, 8, 33, 8,
      31, 12, 27, 8, 23, 9, 22, 14,
    ],
  ],
]
export const FACE: Dot[] = [
  [27, 14, 3, 2, '#f4625a'],
  [34, 14, 3, 2, '#f4625a'],
  [28, 14, 1, 2, '#1b1126'],
  [35, 14, 1, 2, '#1b1126'],
  [26, 12, 2, 1, '#1b1126'],
  [28, 13, 2, 1, '#1b1126'],
  [34, 13, 1, 1, '#1b1126'],
  [35, 12, 3, 1, '#1b1126'],
  [32, 16, 1, 3, '#6b7f8e'],
  [28, 20, 8, 1, '#1b1126'],
  [29, 21, 1, 2, '#ffffff'],
  [34, 21, 1, 2, '#ffffff'],
]
export const LEDGER_LINES: Dot[] = [
  [21, 42, 7, 1, '#c9283c'],
  [21, 45, 7, 1, '#b8a488'],
  [23, 48, 5, 1, '#b8a488'],
  [21, 51, 6, 1, '#b8a488'],
]

/** Count Taxcula: a vampire in a cape, with a ledger. */
export const TAXCULA: SpriteDef = {
  width: 60,
  shapes: [
    ...CAPE,
    ...COLLAR,
    ...LEGS,
    ...COAT,
    ...LEFT_ARM,
    ...LEDGER,
    ...RIGHT_ARM,
    ...CLAW,
    ...HEAD,
  ],
  dots: [...FACE, ...LEDGER_LINES],
}
