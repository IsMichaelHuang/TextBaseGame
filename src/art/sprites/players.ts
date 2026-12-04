import type { MaterialId } from '../materials.ts'
import type { Dot, Shape, SpriteDef } from '../render.ts'
import { face, head, legs, suit, type FaceOptions } from './parts.ts'

export type PlayerId =
  | 'look-1'
  | 'look-2'
  | 'look-3'
  | 'look-4'
  | 'look-5'
  | 'look-6'

export interface LookExtras extends FaceOptions {
  /** The color of the trousers. The default is the jacket color. */
  trousers?: MaterialId
  /** Hair that hangs behind the head. */
  backHair?: Shape[]
  /** More dots, such as freckles. */
  dots?: Dot[]
}

/** The paper that every look holds. */
export const PAPER: Shape = [
  'polygon',
  'paper',
  [33, 34, 45, 35, 43, 50, 32, 48],
]
export const PAPER_LINES: Dot[] = [
  [36, 37, 6, 1, '#b8a488'],
  [36, 40, 6, 1, '#b8a488'],
  [35, 46, 3, 1, '#b8a488'],
]

/** One player who holds a paper. All six share this body. */
export function look(
  skin: MaterialId,
  jacket: MaterialId,
  tie: MaterialId,
  hair: Shape[],
  extras: LookExtras = {},
): SpriteDef {
  const { trousers = jacket, backHair = [], dots = [] } = extras
  return {
    width: 48,
    shapes: [
      // far arm
      ['limb', jacket, [34, 29, 3, 38, 41, 2.6]],
      // legs
      ...legs(trousers, 'black'),
      // jacket, shirt and tie
      ...suit(jacket, tie),
      // the paper and the hand that holds it
      PAPER,
      ['ellipse', skin, [39, 44, 2.7, 2.5]],
      // near arm and hand
      ['limb', jacket, [14.5, 29, 3.4, 12.5, 42, 2.9]],
      ['ellipse', skin, [12.5, 46, 2.9, 3]],
      // hair behind the head
      ...backHair,
      // head
      ...head(skin),
      // hair
      ...hair,
    ],
    dots: [...face(skin, 25, 12, extras), ...PAPER_LINES, ...dots],
  }
}

export type LookArgs = Parameters<typeof look>

/** What makes each look different. The poses use it too. */
export const LOOKS: Record<PlayerId, LookArgs> = {
  'look-1': ['fair', 'navy', 'red', [
    [
      'polygon',
      'brown',
      [16, 13, 15, 5, 19, 1, 28, 0, 34, 3, 35, 8, 31, 6, 24, 7, 20, 8, 19, 13],
    ],
  ]],
  'look-2': [
    'tan',
    'charcoal',
    'wine',
    [
      [
        'polygon',
        'black',
        [
          16, 14, 15, 5, 20, 1, 28, 1, 34, 5, 34, 10, 30, 6, 25, 5,
          21, 9, 20, 15, 21, 27, 14, 28, 15, 20,
        ],
      ],
    ],
    {
      backHair: [
        ['polygon', 'black', [15, 6, 33, 6, 35, 26, 14, 28]],
      ],
      lip: '#a83048',
    },
  ],
  'look-3': [
    'deep',
    'green',
    'gold',
    [
      ['ellipse', 'black', [24.5, 2.5, 11.5, 6.5], { shade: [2.5, 2] }],
      ['polygon', 'black', [13, 2, 19, 4, 18.5, 13, 14, 12], { noLine: true }],
    ],
    { trousers: 'khaki', grin: true },
  ],
  'look-4': [
    'fair',
    'teal',
    'gold',
    [
      [
        'polygon',
        'ginger',
        [16, 13, 16, 5, 20, 1, 28, 0, 34, 4, 34, 9, 28, 5, 22, 8, 20, 13],
      ],
    ],
    {
      backHair: [
        [
          'polygon',
          'ginger',
          [17, 5, 12, 6, 7, 13, 8, 24, 12, 28, 13, 19, 18, 13],
        ],
      ],
      // freckles
      dots: [
        [26, 16, 1, 1, '#b5654a'],
        [31, 16, 1, 1, '#b5654a'],
        [24, 16, 1, 1, '#b5654a'],
      ],
      lip: '#b03a48',
    },
  ],
  'look-5': ['olive', 'purple', 'teal', [
    ['ellipse', 'blond', [19, 5, 5, 5]],
    ['ellipse', 'blond', [31, 5, 4.5, 4.5]],
    ['ellipse', 'blond', [25, 3, 6, 4.5]],
    ['ellipse', 'blond', [17, 11, 3, 4]],
  ]],
  'look-6': [
    'tan',
    'wine',
    'navy',
    [
      [
        'polygon',
        'black',
        [17, 9, 17, 5, 21, 2, 29, 2, 33, 5, 33, 8, 28, 6, 20, 7],
      ],
      [
        'polygon',
        'black',
        [18, 14, 20, 16, 24, 17.4, 32, 17.4, 32, 20, 28, 23, 23, 22, 19, 19],
      ],
    ],
    { trousers: 'charcoal', dots: [[26, 18, 4, 1, '#8f4f30']] },
  ],
}

export const PLAYERS = Object.fromEntries(
  Object.entries(LOOKS).map(([id, args]) => [id, look(...args)]),
) as Record<PlayerId, SpriteDef>
