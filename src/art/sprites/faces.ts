import { MATERIALS, OUTLINE, type MaterialId } from '../materials.ts'
import type { Dot } from '../render.ts'
import type { FaceOptions } from './parts.ts'

export type Mood =
  | 'determined'
  | 'hurt'
  | 'cheer'
  | 'sad'
  | 'wide'
  | 'scared'
  | 'friendly'
  | 'closed'

/** Colors of the mouth. A pose can change them to save a color. */
export interface MouthColors {
  inside?: string
  teeth?: string
}
interface Ctx extends Required<MouthColors> {
  x: number
  y: number
  brow: string
  lip: string
  shadow: string
}
type Draw = (c: Ctx) => Dot[]

export const O = OUTLINE
export const W = '#ffffff'
export const MOUTH = '#7d1428'
const TEAR = '#5c9ce8'

const nose: Draw = ({ x, y, shadow }) => [[x + 3, y + 3, 1, 2, shadow]]
/** One dot for each (dx, dy) pair, in one color. */
const dots = (x: number, y: number, color: string, at: number[][]) =>
  at.map(([i, j]) => [x + i, y + j, 1, 1, color] as Dot)
/** A big round eye. `at` is the left column of the eye. */
const wideEye = (x: number, y: number, at: number): Dot[] => [
  [x + at, y - 2, 4, 5, O],
  [x + at + 1, y - 1, 2, 3, W],
  [x + at + 2, y, 1, 2, O],
]

/** The faces of the poses. Each one draws eyes, brows and a mouth. */
const MOODS: Record<Mood, Draw> = {
  // Eyes in a frown, a brow low at the nose and clenched teeth.
  determined: (c) => [
    [c.x - 1, c.y, 2, 3, O],
    [c.x + 4, c.y, 2, 3, O],
    [c.x - 1, c.y + 1, 1, 1, W],
    [c.x + 4, c.y + 1, 1, 1, W],
    [c.x - 2, c.y - 2, 2, 1, c.brow],
    [c.x, c.y - 1, 2, 1, c.brow],
    [c.x + 3, c.y - 1, 2, 1, c.brow],
    [c.x + 5, c.y - 2, 2, 1, c.brow],
    [c.x + 1, c.y + 6, 5, 2, O],
    [c.x + 2, c.y + 6, 3, 1, c.teeth],
    ...nose(c),
  ],
  // Eyes pressed shut as > and <, and an open mouth.
  hurt: (c) => [
    ...dots(c.x, c.y, O, [
      [-2, -1], [-1, 0], [0, 1], [-1, 2], [-2, 3],
      [6, -1], [5, 0], [4, 1], [5, 2], [6, 3],
    ]),
    [c.x - 2, c.y - 4, 3, 1, c.brow],
    [c.x + 4, c.y - 4, 3, 1, c.brow],
    [c.x + 1, c.y + 5, 4, 4, O],
    [c.x + 2, c.y + 6, 2, 2, c.inside],
    ...nose(c),
  ],
  // Happy eyes that curve up and a wide grin.
  cheer: (c) => [
    ...dots(c.x, c.y, O, [
      [-2, 1], [-1, 0], [0, 0], [1, 1],
      [3, 1], [4, 0], [5, 0], [6, 1],
    ]),
    [c.x - 2, c.y - 3, 4, 1, c.brow],
    [c.x + 4, c.y - 3, 3, 1, c.brow],
    [c.x, c.y + 5, 6, 1, O],
    [c.x + 1, c.y + 6, 4, 2, c.teeth],
    [c.x + 2, c.y + 8, 2, 1, O],
    ...nose(c),
  ],
  // Closed eyes, brows that slope down at the sides, a frown and a tear.
  sad: (c) => [
    ...dots(c.x, c.y, O, [
      [-2, 1], [-1, 2], [0, 2], [1, 1],
      [3, 1], [4, 2], [5, 2], [6, 1],
    ]),
    [c.x - 2, c.y - 1, 1, 1, c.brow],
    [c.x - 1, c.y - 2, 2, 1, c.brow],
    [c.x + 4, c.y - 2, 2, 1, c.brow],
    [c.x + 6, c.y - 1, 1, 1, c.brow],
    [c.x + 2, c.y + 6, 2, 1, c.lip],
    [c.x + 1, c.y + 7, 1, 1, c.lip],
    [c.x + 4, c.y + 7, 1, 1, c.lip],
    [c.x + 5, c.y + 4, 1, 3, TEAR],
    ...nose(c),
  ],
  // Very wide eyes, raised brows and a mouth that is open wide.
  wide: (c) => [
    ...wideEye(c.x, c.y, -2),
    ...wideEye(c.x, c.y, 4),
    [c.x - 2, c.y - 4, 4, 1, c.brow],
    [c.x + 4, c.y - 4, 4, 1, c.brow],
    [c.x, c.y + 6, 6, 4, O],
    [c.x + 1, c.y + 6, 4, 1, c.teeth],
    [c.x + 1, c.y + 7, 4, 2, c.inside],
    ...nose(c),
  ],
  // Wide eyes and a small open mouth.
  scared: (c) => [
    ...wideEye(c.x, c.y, -2),
    ...wideEye(c.x, c.y, 4),
    [c.x - 2, c.y - 4, 4, 1, c.brow],
    [c.x + 4, c.y - 4, 4, 1, c.brow],
    [c.x + 2, c.y + 6, 3, 3, O],
    [c.x + 3, c.y + 7, 1, 1, c.inside],
    ...nose(c),
  ],
  // A kind face: raised brows and a soft smile.
  friendly: (c) => [
    [c.x - 1, c.y - 1, 2, 4, O],
    [c.x + 4, c.y - 1, 2, 4, O],
    [c.x - 1, c.y, 1, 1, W],
    [c.x + 4, c.y, 1, 1, W],
    [c.x - 2, c.y - 4, 4, 1, c.brow],
    [c.x + 4, c.y - 4, 3, 1, c.brow],
    [c.x - 1, c.y + 5, 1, 1, O],
    [c.x, c.y + 6, 6, 1, O],
    [c.x + 6, c.y + 5, 1, 1, O],
    ...nose(c),
  ],
  // Closed eyes and a flat mouth.
  closed: (c) => [
    [c.x - 2, c.y + 1, 3, 1, O],
    [c.x + 3, c.y + 1, 3, 1, O],
    [c.x - 2, c.y - 2, 4, 1, c.brow],
    [c.x + 4, c.y - 2, 3, 1, c.brow],
    [c.x + 1, c.y + 6, 4, 1, O],
    ...nose(c),
  ],
}

/** The dots of a face with a mood. (x, y) is the middle of the head. */
export function mood(
  name: Mood,
  skin: MaterialId,
  x = 25,
  y = 12,
  { brow = OUTLINE, lip }: FaceOptions = {},
  { inside = MOUTH, teeth = W }: MouthColors = {},
): Dot[] {
  const shadow = MATERIALS[skin][0]
  return MOODS[name]({ x, y, brow, lip: lip ?? shadow, shadow, inside, teeth })
}
