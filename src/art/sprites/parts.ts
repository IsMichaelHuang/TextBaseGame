import { MATERIALS, OUTLINE, type MaterialId } from '../materials.ts'
import type { Dot, Shape } from '../render.ts'

/** Two legs with two shoes. `top` is the row where the legs start. */
export function legs(
  pants: MaterialId,
  shoes: MaterialId,
  top = 44,
): Shape[] {
  return [
    ['polygon', pants, [25, top, 32, top, 32, 65, 27, 65]],
    ['polygon', shoes, [26, 64, 32, 64, 36, 67, 36, 69, 26, 69]],
    ['polygon', pants, [16, top, 25, top, 23, 65, 17, 65]],
    ['polygon', shoes, [16, 64, 23, 64, 27, 67, 27, 69, 16, 69]],
  ]
}

/** A neck, a skull and an ear. (x, y) is the middle of the head. */
export function head(skin: MaterialId, x = 25, y = 12): Shape[] {
  return [
    [
      'polygon',
      skin,
      [x - 4, y + 6, x + 3, y + 6, x + 3, y + 14, x - 4, y + 14],
      { flat: 0 },
    ],
    [
      'polygon',
      skin,
      [
        x - 7, y - 8, x + 5, y - 8, x + 8, y - 3, x + 8, y + 4,
        x + 6, y + 8, x + 3, y + 10, x - 2, y + 10, x - 6, y + 6,
        x - 8, y,
      ],
    ],
    ['ellipse', skin, [x - 7, y + 2, 2, 2.6], { noLine: true }],
  ]
}

export interface FaceOptions {
  /** The color of the brows. The default is the outline color. */
  brow?: string
  /** The color of the lips. The default is the shadow of the skin. */
  lip?: string
  grin?: boolean
}

/** Eyes, brows, nose and mouth. (x, y) is the middle of the head. */
export function face(
  skin: MaterialId,
  x = 25,
  y = 12,
  { brow = OUTLINE, lip, grin }: FaceOptions = {},
): Dot[] {
  const shadow = MATERIALS[skin][0]
  return [
    [x - 1, y - 1, 2, 4, OUTLINE],
    [x + 4, y - 1, 2, 4, OUTLINE],
    [x - 1, y, 1, 1, '#ffffff'],
    [x + 4, y, 1, 1, '#ffffff'],
    [x - 2, y - 3, 4, 1, brow],
    [x + 4, y - 3, 3, 1, brow],
    [x + 3, y + 3, 1, 2, shadow],
    ...(grin
      ? ([
          [x, y + 6, 5, 1, OUTLINE],
          [x + 1, y + 7, 3, 1, '#ffffff'],
        ] as Dot[])
      : ([[x + 1, y + 6, 4, 1, lip ?? shadow]] as Dot[])),
  ]
}

/** A jacket, a white shirt and a tie. */
export function suit(jacket: MaterialId, tie: MaterialId): Shape[] {
  return [
    [
      'polygon',
      jacket,
      [14, 27, 20, 23, 30, 23, 35, 27, 33, 47, 15, 47],
    ],
    ['polygon', 'white', [22, 23, 30, 23, 27, 36], { flat: 2 }],
    [
      'polygon',
      tie,
      [25, 25, 28, 25, 28.5, 33, 26.5, 36, 25, 33],
      { noLine: true },
    ],
  ]
}
