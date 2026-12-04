import { bigDots } from './glyphs.ts'
import { snap, type Painter } from './sky.ts'
import { OUTLINE } from './street.ts'

/** Dark, base and light of the letter faces. */
export type Face = readonly [string, string, string]
export const GOLD: Face = ['#a8691e', '#f0b42c', '#fff08a']

export interface LetterOptions {
  face?: Face
  smooth?: boolean
  shadow?: boolean
}

/**
 * Big letters with a dark outline and a hard shadow. A smooth letter has
 * 10 by 14 dots, a plain one 5 by 7. The size s is the size of a dot.
 * The shadow can be off.
 */
export function bigText(
  p: Painter,
  t: string,
  x: number,
  y: number,
  s: number,
  { face = GOLD, smooth = false, shadow = true }: LetterOptions = {},
) {
  const R = snap(p)
  const pitch = smooth ? 12 : 6
  const pass = (fn: (px: number, py: number, a: boolean, b: boolean) => void) =>
    [...t].forEach((letter, i) =>
      bigDots(
        letter,
        (c, r, a, b) => fn(x + (i * pitch + c) * s, y + r * s, a, b),
        smooth,
      ),
    )
  if (shadow) {
    pass((px, py) => R(px + s, py + s, s + 2, s + 2, OUTLINE))
    pass((px, py) => R(px + s + 1, py + s + 1, s + 1, s + 1, OUTLINE))
  }
  pass((px, py) => R(px - 1, py - 1, s + 2, s + 2, OUTLINE))
  pass((px, py, above, below) => {
    R(px, py, s, s, face[1])
    if (!above) R(px, py, s, 1, face[2])
    if (!below) R(px, py + s - 1, s, 1, face[0])
  })
}
