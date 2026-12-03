import { MATERIALS, type MaterialId } from '../materials.ts'
import { snap, type Painter } from './sky.ts'
import { LIGHT, OUTLINE, WINDOW_LIT } from './street.ts'

const POLE = ['#2e1a3c', '#4c2450', '#7c5c80']

/** A solid shape: dark outline, light top, base, and a shade at the foot. */
export function solid(
  p: Painter,
  x: number,
  y: number,
  w: number,
  h: number,
  m: MaterialId,
) {
  const R = snap(p)
  const [shade, base, light] = MATERIALS[m]
  R(x - 1, y - 1, w + 2, h + 2, OUTLINE)
  R(x, y, w, h, base)
  R(x, y, w, 2, light)
  R(x, y + h - 2, w, 2, shade)
}

/** A round blob, from row widths. The outline is 1 pixel. */
export function blob(
  p: Painter,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  m: MaterialId,
) {
  const R = snap(p)
  const [shade, base, light] = MATERIALS[m]
  for (let y = -ry - 1; y <= ry + 1; y++) {
    const q = (r: number) => Math.sqrt(Math.max(0, 1 - (y / r) ** 2))
    const w = (rx + 1) * q(ry + 1) | 0
    R(cx - w, cy + y, w * 2, 1, OUTLINE)
    const i = rx * q(ry) | 0
    const c = y < -ry / 3 ? light : y > ry / 2 ? shade : base
    R(cx - i, cy + y, i * 2, 1, c)
  }
}

/** A pole with an outline and three tones. */
export function pole(p: Painter, x: number, top: number, bottom: number) {
  const R = snap(p)
  R(x - 1, top, 5, bottom - top, OUTLINE)
  R(x, top, 3, bottom - top, POLE[1])
  R(x, top, 1, bottom - top, POLE[2])
  R(x + 2, top, 1, bottom - top, POLE[0])
}

/** Light in three flat steps. Dots get denser toward the middle. */
export function cone(
  p: Painter,
  cx: number,
  y: number,
  h: number,
  wide: number,
) {
  const R = snap(p)
  for (let j = 0; j < h; j++) {
    const half = 3 + ((wide - 3) * j) / h
    for (let i = -half | 0; i <= half; i++) {
      const d = Math.abs(i) / half
      const x = cx + i
      const k = (x + y + j) & 3
      if (d > 0.72) {
        if (k === 0) R(x, y + j, 1, 1, WINDOW_LIT)
      } else if (d > 0.4) {
        if (k % 2 === 0) R(x, y + j, 1, 1, WINDOW_LIT)
      } else if (k !== 3) R(x, y + j, 1, 1, LIGHT)
    }
  }
}

/** The light of a lamp on the ground, as dots in an ellipse. */
export function pool(
  p: Painter,
  cx: number,
  y: number,
  rx: number,
  ry: number,
) {
  const R = snap(p)
  for (let j = -ry; j <= ry; j++)
    for (let i = -rx; i <= rx; i++) {
      const d = (i / rx) ** 2 + (j / ry) ** 2
      if (d < 1 && (i + j) % (d > 0.5 ? 4 : 2) === 0)
        R(cx + i, y + j, 1, 1, d > 0.5 ? '#b8784c' : WINDOW_LIT)
    }
}

/** A street lamp. The arm points to the side, 1 or -1. Returns the lamp x. */
export function lamp(
  p: Painter,
  x: number,
  top: number,
  bottom: number,
  side: number,
) {
  const R = snap(p)
  pole(p, x, top, bottom)
  R(x - 3, bottom - 5, 9, 5, OUTLINE)
  R(x - 2, bottom - 4, 7, 4, POLE[1])
  const lx = x + 1 + side * 9
  R(Math.min(x, lx) - 1, top - 1, Math.abs(lx - x) + 3, 4, OUTLINE)
  R(Math.min(x, lx), top, Math.abs(lx - x) + 1, 2, POLE[1])
  R(lx - 6, top + 2, 13, 6, OUTLINE)
  R(lx - 5, top + 3, 11, 4, LIGHT)
  R(lx - 5, top + 3, 11, 1, '#fffbe8')
  R(lx - 4, top - 1, 9, 2, POLE[2])
  return lx
}

/** White stripes of a crossing, between two rows. */
export function zebra(
  p: Painter,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const R = snap(p)
  for (let q = x; q < x + w; q += 12) {
    R(q, y, 7, h, '#fffbe8')
    R(q, y + h - 2, 7, 2, '#d8c8d0')
  }
}

/** One board: a plank with a pointed end. Points right or left. */
export function board(
  p: Painter,
  x: number,
  y: number,
  right: boolean,
  c: string,
) {
  const R = snap(p)
  const x0 = right ? x - 6 : x - 29
  R(x0 - 1, y - 1, 36, 14, OUTLINE)
  R(x0, y, 34, 12, c)
  R(x0, y, 34, 2, '#fffbe8')
  R(x0, y + 10, 34, 2, '#1b1126')
  for (let k = 0; k < 6; k++) {
    const h = 14 - k * 2
    const q = right ? x0 + 35 + k : x0 - 1 - k
    R(q, y - 1 + k, 1, h, OUTLINE)
    if (k) R(right ? q - 1 : q + 1, y + k, 1, 12 - k * 2, c)
  }
  return x0
}
