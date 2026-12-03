import { MATERIALS, type MaterialId } from '../materials.ts'
import { bigDots, text } from './glyphs.ts'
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

/** A black bag with a knot. */
export function bag(p: Painter, x: number, y: number, r: number) {
  const R = snap(p)
  blob(p, x, y, r, r - 1, 'black')
  R(x - 1, y - r - 3, 3, 3, OUTLINE)
  R(x, y - r - 2, 1, 2, '#524c66')
  R(x - r / 2, y - r / 2, 2, 2, '#8a84a0')
}

/** A green dumpster with ribs, an open lid and wheels. */
export function dumpster(p: Painter, x: number, y: number, w: number) {
  const R = snap(p)
  const [shade, base, light] = MATERIALS.green
  solid(p, x, y + 6, w, 36, 'green')
  for (let q = x + 8; q < x + w - 4; q += 12) {
    R(q, y + 10, 1, 28, shade)
    R(q + 1, y + 10, 1, 28, light)
  }
  R(x, y + 30, w, 2, shade)
  R(x - 2, y, w + 4, 7, OUTLINE)
  R(x - 1, y + 1, w + 2, 5, '#144438')
  R(x - 1, y + 1, w + 2, 1, base)
  R(x + 8, y + 18, 12, 8, '#f0e2c0')
  R(x + 10, y + 20, 8, 1, '#c9283c')
  R(x + 10, y + 23, 5, 1, '#524c66')
  for (const q of [x + 6, x + w - 12]) {
    R(q - 1, y + 41, 8, 6, OUTLINE)
    R(q, y + 42, 6, 4, '#2c2838')
  }
}

/** A cardboard box with an open laptop, with the screen lit. */
export function laptopBox(p: Painter, x: number, y: number) {
  const R = snap(p)
  solid(p, x, y + 14, 46, 20, 'cardboard')
  R(x + 2, y + 14, 42, 1, '#7d5634')
  R(x + 18, y + 22, 10, 2, '#e2bc80')
  R(x + 6, y + 26, 6, 1, '#7d5634')
  R(x - 1, y + 8, 48, 7, OUTLINE)
  R(x, y + 9, 46, 5, '#e2bc80')
  R(x + 5, y, 36, 3, OUTLINE)
  R(x + 6, y - 20, 34, 22, OUTLINE)
  R(x + 7, y - 19, 32, 20, '#524c66')
  R(x + 9, y - 17, 28, 16, '#5c9ce8')
  R(x + 9, y - 17, 28, 5, '#a8d8f8')
  R(x + 11, y - 9, 9, 1, '#1e3a7a')
  R(x + 11, y - 6, 14, 1, '#1e3a7a')
  R(x + 28, y - 13, 6, 6, '#fffbe8')
  R(x + 3, y + 2, 40, 7, OUTLINE)
  R(x + 4, y + 3, 38, 5, '#888296')
  R(x + 4, y + 3, 38, 1, '#bcb8c4')
  for (let q = x + 7; q < x + 40; q += 4) R(q, y + 5, 2, 1, '#2c2838')
}

/** A traffic light on a pole. The light is red. */
export function trafficLight(
  p: Painter,
  x: number,
  top: number,
  bottom: number,
) {
  const R = snap(p)
  pole(p, x, top + 22, bottom)
  R(x - 5, top, 13, 24, OUTLINE)
  R(x - 4, top + 1, 11, 22, '#2c2838')
  R(x - 4, top + 1, 2, 22, '#524c66')
  const lamps = ['#ff5c4c', '#4a3a28', '#1d4a32']
  lamps.forEach((c, i) => {
    R(x - 2, top + 3 + i * 7, 7, 5, OUTLINE)
    R(x - 1, top + 4 + i * 7, 5, 3, c)
  })
  R(x, top + 4, 3, 1, '#ffd0c0')
}

/** White stripes of a crossing, between two rows. */
export function zebra(p: Painter, x: number, y: number, w: number, h: number) {
  const R = snap(p)
  for (let q = x; q < x + w; q += 12) {
    R(q, y, 7, h, '#fffbe8')
    R(q, y + h - 2, 7, 2, '#d8c8d0')
  }
}

/** One board: a plank with a pointed end. Points right or left. */
function board(p: Painter, x: number, y: number, right: boolean, c: string) {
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

/** A signpost with four arrow boards: N, E, S and W. */
export function signpost(p: Painter, x: number, top: number, bottom: number) {
  const R = snap(p)
  pole(p, x, top, bottom)
  R(x - 2, top - 3, 7, 4, OUTLINE)
  R(x - 1, top - 2, 5, 2, WINDOW_LIT)
  const boards: [string, string][] = [
    ['N', '#c9283c'], ['E', '#2c62b8'], ['S', '#327a46'], ['W', '#c98552'],
  ]
  boards.forEach(([letter, color], i) => {
    const y = top + 6 + i * 17
    const x0 = board(p, x, y, letter !== 'W', color)
    bigDots(letter, (c, r) => {
      R(x0 + 8 + c * 2, y + 2 + r, 2, 1, '#fffbe8')
    })
    if (letter === 'N' || letter === 'S') {
      const up = letter === 'N'
      for (let k = 0; k < 4; k++)
        R(x0 + 24 - k, y + (up ? 2 + k : 9 - k), k * 2 + 1, 1, '#fffbe8')
    }
  })
}

/** A star plaque on the sidewalk: brass rim, dark tile, pink star. */
export function walkStar(p: Painter, x: number, y: number) {
  const R = snap(p)
  R(x, y, 24, 14, '#6c4a20')
  R(x + 1, y + 1, 22, 12, '#2c2838')
  const rows: [number, number][] = [
    [11, 2], [10, 4], [9, 6], [3, 18], [5, 14], [7, 10], [7, 10], [6, 4],
  ]
  rows.forEach(([a, w], j) => {
    if (j === 6) {
      R(x + 5, y + 8, 5, 2, '#e05c7c')
      R(x + 14, y + 8, 5, 2, '#e05c7c')
    } else R(x + a, y + 1 + j, w, 1, j < 3 ? '#fff08a' : '#e05c7c')
  })
  R(x + 1, y + 12, 22, 1, '#a8691e')
}

/** A dotted glow in two steps, for flashing lights. */
function glow(p: Painter, cx: number, cy: number, r: number, c: string) {
  const R = snap(p)
  for (let j = -r; j <= r; j++)
    for (let i = -r * 2; i <= r * 2; i++) {
      const d = Math.hypot(i / 2, j)
      if (d < r && d > 2 && (i + j) % 2 === 0) R(cx + i, cy + j, 1, 1, c)
    }
}

/** A patrol car with the nose to the right. The y is under the wheels. */
export function patrolCar(p: Painter, x: number, y: number) {
  const R = snap(p)
  const [ws, wb, wl] = MATERIALS.white
  R(x + 2, y - 4, 122, 5, '#1b1126')
  // The cabin, narrower at the top.
  for (let j = 0; j < 24; j++) {
    const inset = 10 - ((j * 10) / 24 | 0)
    R(x + 28 + inset, y - 60 + j, 66 - inset * 2, 1, OUTLINE)
    R(x + 30 + inset, y - 60 + j, 62 - inset * 2, 1, '#2c2838')
  }
  for (let j = 3; j < 22; j++) {
    const inset = 10 - ((j * 10) / 24 | 0)
    const c = j < 12 ? '#2c62b8' : '#1e3a7a'
    R(x + 34 + inset, y - 60 + j, 54 - inset * 2, 1, c)
    if (74 - j * 2 > 34 + inset) R(x + 74 - j * 2, y - 60 + j, 4, 1, '#f28c66')
  }
  R(x + 60, y - 56, 3, 22, OUTLINE)
  // The body.
  R(x - 1, y - 37, 126, 28, OUTLINE)
  R(x, y - 36, 124, 26, '#2c2838')
  R(x, y - 36, 124, 2, '#524c66')
  R(x + 118, y - 36, 6, 4, OUTLINE)
  R(x, y - 12, 124, 3, '#17131f')
  for (const dx of [32, 62]) {
    R(x + dx - 1, y - 35, 30, 24, OUTLINE)
    R(x + dx, y - 34, 28, 22, wb)
    R(x + dx, y - 34, 28, 2, wl)
    R(x + dx, y - 14, 28, 2, ws)
    R(x + dx + 21, y - 28, 5, 2, '#17131f')
  }
  text(p, 'POLICE', x + 36, y - 27, 1, OUTLINE)
  R(x + 36, y - 20, 22, 1, '#c9283c')
  R(x + 118, y - 31, 6, 4, '#ffd06c')
  R(x + 120, y - 31, 4, 1, '#fffbe8')
  R(x + 118, y - 22, 6, 6, '#524c66')
  R(x + 2, y - 31, 4, 5, '#c9283c')
  // The light bar, with a glow.
  glow(p, x + 54, y - 68, 12, '#ff5c4c')
  glow(p, x + 74, y - 68, 12, '#5c9ce8')
  R(x + 44, y - 70, 38, 11, OUTLINE)
  R(x + 45, y - 69, 18, 9, '#c9283c')
  R(x + 63, y - 69, 18, 9, '#2c62b8')
  R(x + 47, y - 68, 14, 3, '#ff8c7c')
  R(x + 65, y - 68, 14, 3, '#8cc8f8')
  R(x + 61, y - 69, 4, 9, '#fffbe8')
  for (const wx of [x + 28, x + 98]) {
    blob(p, wx, y - 10, 11, 11, 'black')
    blob(p, wx, y - 10, 5, 5, 'grey')
    R(wx - 1, y - 11, 2, 2, '#bcb8c4')
  }
}
