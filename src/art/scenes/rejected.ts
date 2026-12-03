import { text } from './glyphs.ts'
import { cone, lamp, pool, solid } from './props.ts'
import { scatter } from './props-inside.ts'
import { sky, snap, type Painter } from './sky.ts'
import { BOTTOM, OUTLINE, WINDOW_LIT } from './street.ts'
import { storefront } from './storefront.ts'

const NIGHT = [
  '#0a1020', '#0e1830', '#12203c', '#162848', '#1a3054', '#203a64',
  '#264470', '#2c4e7c', '#345888',
]

/** A flat dark cloud, with a lighter belly. */
function cloud(p: Painter, cx: number, cy: number, rx: number, ry: number) {
  const R = snap(p)
  for (let j = -ry; j <= ry; j++) {
    const w = (rx * Math.sqrt(1 - (j / ry) ** 2)) | 0
    R(cx - w, cy + j, w * 2, 1, j > ry / 2 ? '#3a4c6c' : '#222f4c')
  }
}

/** A dark block of a city with a few lit windows. */
function block(p: Painter, x: number, w: number, h: number, n: number) {
  const R = snap(p)
  const t = BOTTOM - h
  R(x - 1, t - 1, w + 2, h + 1, OUTLINE)
  R(x, t, w, h, '#1a2440')
  R(x + w - 5, t, 5, h, '#121a30')
  R(x, t, w, 2, '#34456c')
  for (let y = t + 8; y < 118; y += 10)
    for (let q = x + 5; q < x + w - 9; q += 9) {
      const on = scatter(q * 7 + y + n, 5) === 0
      R(q - 1, y - 1, 7, 8, OUTLINE)
      R(q, y, 5, 6, on ? WINDOW_LIT : '#0e162c')
      R(q, y, 5, 1, on ? '#fff0b0' : '#1c2848')
    }
  R(x + (w >> 1), t - 8, 1, 7, OUTLINE)
}

/** A puddle with rings, from the center and the two radii. */
function puddle(p: Painter, cx: number, cy: number, rx: number, ry: number) {
  const R = snap(p)
  for (let j = -ry; j <= ry; j++) {
    const w = (rx * Math.sqrt(1 - (j / ry) ** 2)) | 0
    R(cx - w, cy + j, w * 2, 1, j < 0 ? '#2c4a78' : '#1c3258')
    if (j === -ry || j === ry) R(cx - w, cy + j, w * 2, 1, '#6a8cbc')
    else {
      R(cx - w, cy + j, 1, 1, '#6a8cbc')
      R(cx + w - 1, cy + j, 1, 1, '#6a8cbc')
    }
  }
  for (const k of [0.45, 0.8]) {
    const [a, b] = [rx * k, ry * k]
    for (let t = 0; t < 40; t++) {
      if (t % 5 === 4) continue
      const ang = (t / 40) * Math.PI * 2
      R(cx + Math.cos(ang) * a, cy + Math.sin(ang) * b, 1, 1, '#a8c4e8')
    }
  }
}

/** The wet pavement and the road. */
function ground(p: Painter) {
  const R = snap(p)
  R(0, BOTTOM, 320, 31, '#1e2a44')
  R(0, BOTTOM, 320, 2, '#4a6088')
  R(0, 136, 320, 1, '#141c30')
  for (let y = 137; y < 164; y++)
    for (let i = -9; i < 10; i++)
      R(160 + i * (y - 104) * 0.85, y, 1, 1, '#2c3a58')
  R(0, 146, 320, 1, '#2c3a58')
  for (let i = 0; i < 40; i++)
    R(scatter(i, 320), 138 + scatter(i + 50, 24), 4, 1, '#3c5078')
  R(0, 162, 320, 3, '#34456c')
  R(0, 165, 320, 15, '#121a2c')
  R(0, 165, 320, 1, '#4a6088')
  for (let x = 6; x < 320; x += 44) R(x, 175, 22, 2, '#6a6048')
}

/** Rain: short slanted lines, the same in every picture. */
function rain(p: Painter) {
  const R = snap(p)
  for (let i = 0; i < 300; i++) {
    const x = scatter(i * 2, 330)
    const y = scatter(i * 3 + 1, 190) - 8
    const c = i % 3 ? '#7e9cc8' : '#4c6894'
    R(x, y, 1, 3, c)
    R(x - 1, y + 3, 1, 3, c)
    R(x - 2, y + 6, 1, 2, c)
  }
}

/** A street at night in the rain, with the restaurant shut. */
export function rejected(p: Painter) {
  const R = snap(p)
  sky(p, NIGHT)
  for (const [x, y, a, b] of [[40, 20, 60, 9], [170, 10, 70, 8],
    [270, 28, 56, 8], [110, 50, 50, 6]]) cloud(p, x, y, a, b)
  const sky_blocks = [[118, 36, 84], [152, 30, 100], [182, 40, 70],
    [224, 34, 92], [258, 36, 64], [290, 32, 86]]
  sky_blocks.forEach(([x, w, h], n) => block(p, x, w, h, n))
  storefront(p, 0, 118, false)
  R(8, 102, 54, 22, OUTLINE)
  R(9, 103, 52, 20, '#8a2438')
  R(9, 103, 52, 2, '#c4506a')
  text(p, 'CLOSED', 11, 108, 2, '#f0e8f8', '#4c1434')
  ground(p)
  solid(p, 246, 114, 16, 20, 'grey')
  R(244, 110, 20, 5, OUTLINE)
  R(245, 111, 18, 3, '#46485f')
  for (const x of [250, 255, 259]) R(x, 118, 1, 12, '#565064')
  solid(p, 292, 118, 10, 16, 'red')
  R(290, 114, 14, 5, OUTLINE)
  R(291, 115, 12, 3, '#c9283c')
  const lx = lamp(p, 170, 40, BOTTOM, -1)
  cone(p, lx, 52, 100, 40)
  pool(p, lx, 150, 46, 10)
  puddle(p, 50, 152, 22, 5)
  puddle(p, 214, 150, 18, 4)
  puddle(p, 100, 173, 26, 5)
  puddle(p, 262, 172, 22, 5)
  puddle(p, 176, 171, 16, 4)
  rain(p)
}
