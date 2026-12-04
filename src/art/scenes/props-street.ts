import { MATERIALS } from '../materials.ts'
import { bigDots, text } from './glyphs.ts'
import { blob, board, pole, solid } from './props.ts'
import { snap, type Painter } from './sky.ts'
import { OUTLINE, WINDOW_LIT } from './street.ts'

/** A trash bag, wider than high. The y is its foot, r is half its width. */
export function bag(p: Painter, x: number, y: number, r: number) {
  const R = snap(p)
  const h = (r * 1.3) | 0
  const top = y - h
  for (let j = 0; j < h; j++) {
    // Slumped: narrow at the neck, widest near the foot.
    const k = Math.sin((Math.min(1, (j + 2) / h) * Math.PI) / 2 + 0.2)
    const w = Math.min(r, 2 + (r * k) | 0)
    const c = j < 3 ? '#6c6684' : j > h - 3 ? '#241f33' : '#3c3852'
    R(x - w - 1, top + j, w * 2 + 2, 1, OUTLINE)
    R(x - w, top + j, w * 2, 1, c)
  }
  R(x - r - 1, y, r * 2 + 2, 1, OUTLINE)
  // Folds and a shine.
  R(x - r / 2, top + 5, 1, h - 7, '#241f33')
  R(x + r / 3, top + 4, 1, h - 6, '#241f33')
  R(x + r / 3 + 1, top + 5, 1, h - 9, '#6c6684')
  R(x - r + 2, top + h / 2, 2, 3, '#8a84a0')
  // The tied top with two ears.
  R(x - 2, top - 2, 5, 3, OUTLINE)
  R(x - 1, top - 1, 3, 2, '#3c3852')
  R(x - 4, top - 4, 3, 3, OUTLINE)
  R(x - 3, top - 3, 1, 2, '#6c6684')
  R(x + 2, top - 5, 3, 4, OUTLINE)
  R(x + 3, top - 4, 1, 3, '#6c6684')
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
