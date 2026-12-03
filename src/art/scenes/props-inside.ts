import { MATERIALS, type MaterialId } from '../materials.ts'
import { text } from './glyphs.ts'
import { blob } from './props.ts'
import { scatter, snap, type Painter } from './sky.ts'
import { OUTLINE } from './street.ts'

/** Rows of [half width, height, color], stacked, with one outline. */
function stack(
  p: Painter,
  cx: number,
  y: number,
  rows: [number, number, string][],
) {
  const R = snap(p)
  let at = y
  for (const [hw, h] of rows) {
    R(cx - hw - 1, at - 1, hw * 2 + 2, h + 2, OUTLINE)
    at += h
  }
  at = y
  for (const [hw, h, c] of rows) {
    R(cx - hw, at, hw * 2, h, c)
    at += h
  }
}

/** A burger, 13 rows high. The y is the top. */
export function burger(p: Painter, cx: number, y: number) {
  const R = snap(p)
  stack(p, cx, y, [
    [6, 1, '#f0b42c'], [9, 1, '#f0b42c'], [10, 2, '#d9822b'],
    [11, 1, '#62b060'], [10, 1, '#ffd06c'], [11, 3, '#6b3c2a'],
    [10, 2, '#d9822b'],
  ])
  for (const [a, b] of [[-5, 1], [-1, 0], [3, 1], [6, 2]])
    R(cx + a, y + b + 1, 2, 1, '#fff08a')
}

/** A carton of fries, 16 rows high. The y is the top. */
export function fries(p: Painter, cx: number, y: number) {
  const R = snap(p)
  stack(p, cx, y + 8, [
    [7, 2, '#f4625a'], [7, 3, '#c9283c'], [6, 3, '#c9283c'],
  ])
  R(cx - 6, y + 8, 12, 1, '#ffd06c')
  for (let i = -5; i <= 4; i += 2) {
    const top = y + (scatter(i + 9, 3) | 0)
    R(cx + i - 1, top - 1, 4, 10 - (top - y), OUTLINE)
  }
  for (let i = -5; i <= 4; i += 2) {
    const top = y + (scatter(i + 9, 3) | 0)
    R(cx + i, top, 2, 9 - (top - y), '#f0b42c')
    R(cx + i, top, 1, 9 - (top - y), '#fff08a')
  }
}

/** A cup with a lid and a straw, 16 rows high. The y is the top. */
export function cup(p: Painter, cx: number, y: number) {
  const R = snap(p)
  R(cx + 1, y - 2, 2, 5, OUTLINE)
  R(cx + 2, y - 2, 1, 4, '#c9283c')
  stack(p, cx, y + 2, [
    [6, 2, '#fffbe8'], [5, 3, '#c9283c'], [5, 3, '#fffbe8'],
    [4, 3, '#c9283c'], [4, 3, '#fffbe8'],
  ])
  R(cx - 4, y + 4, 1, 11, '#ff9c8c')
}

/** A price with a dollar sign. The number is one or two digits. */
export function money(
  p: Painter,
  n: string,
  x: number,
  y: number,
  s: number,
  color: string,
  shadow?: string,
) {
  const R = snap(p)
  if (shadow) R(x + s + 1, y - s + 1, s, s * 7, shadow)
  R(x + s, y - s, s, s * 7, color)
  text(p, 'S', x, y, s, color, shadow)
  text(p, n, x + 4 * s, y, s, color, shadow)
}

/** A balloon with a knot and a string. The y is its middle. */
export function balloon(
  p: Painter,
  x: number,
  y: number,
  m: MaterialId,
  string = 20,
) {
  const R = snap(p)
  blob(p, x, y, 7, 9, m)
  R(x - 4, y - 6, 2, 3, '#ffffff')
  R(x - 2, y + 11, 5, 3, OUTLINE)
  R(x - 1, y + 11, 3, 2, MATERIALS[m][1])
  R(x, y + 14, 1, string, '#d8d6e8')
}

/** A pendant lamp on a cord. The y is the row of the ceiling. */
export function pendant(p: Painter, x: number, y: number) {
  const R = snap(p)
  R(x, y, 1, 7, OUTLINE)
  R(x - 8, y + 7, 17, 7, OUTLINE)
  R(x - 7, y + 8, 15, 5, '#d9822b')
  R(x - 7, y + 8, 15, 1, '#f0b42c')
  R(x - 5, y + 14, 11, 3, OUTLINE)
  R(x - 4, y + 14, 9, 2, '#fffbe8')
}

/** A pattern of dots: rows of 0 and 1, drawn with a hard shadow. */
function dots(
  p: Painter,
  rows: string[],
  x: number,
  y: number,
  s: number,
  color: string,
  shadow?: string,
) {
  const R = snap(p)
  rows.forEach((row, j) =>
    [...row].forEach((dot, i) => {
      if (dot !== '1') return
      if (shadow) R(x + i * s + 1, y + j * s + 1, s, s, shadow)
      R(x + i * s, y + j * s, s, s, color)
    }),
  )
}

const M = ['10001', '11011', '10101', '10001', '10001']
const SMALL_C = ['', '011', '100', '100', '011']

/** The word McDONALD in plain letters. It is 33 dots wide, 5 high. */
export function mcDonald(
  p: Painter,
  x: number,
  y: number,
  s: number,
  color: string,
  shadow?: string,
) {
  dots(p, M, x, y, s, color, shadow)
  dots(p, SMALL_C, x + 6 * s, y, s, color, shadow)
  text(p, 'DONALD', x + 10 * s, y, s, color, shadow)
}
