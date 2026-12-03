import { bigText, type Face } from './lettering.ts'
import { blob, walkStar } from './props.ts'
import { cloud, hills, sky, snap, SUNSET, sun, type Painter } from './sky.ts'
import {
  building, LIGHT, OUTLINE, road, sidewalk, WINDOW_LIT,
} from './street.ts'

const PINK: Face = ['#c9283c', '#ff7c9c', '#ffd0dc']
const ROSE: Face = ['#9c2454', '#e0407c', '#ff9cc0']

/** A poster in a frame. The picture is made of a few shapes. */
function poster(p: Painter, x: number, y: number, n: number) {
  const R = snap(p)
  const tone = [['#2c62b8', '#5c9ce8'], ['#862050', '#e05c7c'],
    ['#327a46', '#62b060']][n % 3]
  R(x - 1, y - 1, 24, 38, OUTLINE)
  R(x, y, 22, 36, '#f0e2c0')
  R(x + 2, y + 2, 18, 22, tone[0])
  R(x + 2, y + 2, 18, 8, tone[1])
  R(x + 7, y + 8, 8, 8, '#ffd9ae')
  R(x + 5, y + 16, 12, 8, '#fffbe8')
  R(x + 3, y + 27, 16, 2, '#1b1126')
  R(x + 6, y + 31, 10, 1, '#b8a488')
}

/** The sign of the theater: bulbs around a lit board. */
function marquee(p: Painter, x: number, y: number, w: number, h: number) {
  const R = snap(p)
  R(x - 3, y - 3, w + 6, h + 6, OUTLINE)
  R(x - 2, y - 2, w + 4, h + 4, '#862050')
  R(x, y, w, h, OUTLINE)
  R(x + 2, y + 2, w - 4, h - 4, '#4c1434')
  for (let q = x - 1; q < x + w; q += 7) {
    R(q, y - 2, 3, 2, q % 14 ? LIGHT : WINDOW_LIT)
    R(q + 3, y + h, 3, 2, q % 14 ? WINDOW_LIT : LIGHT)
  }
  for (let q = y + 2; q < y + h; q += 7) {
    R(x - 2, q, 2, 3, q % 14 ? WINDOW_LIT : LIGHT)
    R(x + w, q, 2, 3, q % 14 ? LIGHT : WINDOW_LIT)
  }
  bigText(p, 'DEMI LIVE', x + 10, y + 7, 3, PINK, false, false)
}

/** A swirl of frozen yogurt in a cone. */
function swirl(p: Painter, x: number, y: number) {
  const R = snap(p)
  R(x - 9, y + 20, 18, 2, OUTLINE)
  for (let j = 0; j < 14; j++) {
    const w = 18 - j
    R(x - w / 2 - 1, y + 20 + j, w + 2, 1, OUTLINE)
    R(x - w / 2, y + 20 + j, w, 1, j % 4 < 2 ? '#e2bc80' : '#b88850')
  }
  blob(p, x, y + 14, 11, 6, 'wine')
  blob(p, x, y + 6, 8, 5, 'red')
  blob(p, x, y - 1, 5, 4, 'red')
  R(x - 1, y - 7, 3, 3, OUTLINE)
  R(x, y - 6, 1, 2, '#fff08a')
  R(x - 5, y + 4, 3, 1, '#ffd9ae')
}

/** The old theater and the frozen yogurt shop. */
export function downtown(p: Painter) {
  const R = snap(p)
  sky(p, SUNSET)
  sun(p, 252, 92, 24)
  cloud(p, 60, 8, [[0, 0, 20, 5], [14, -4, 12, 6], [30, 1, 18, 4]])
  hills(p, {
    base: 30, slow: [8, 37, 2], fast: [3, 13, 1],
    color: '#7a3668', edge: '#c4607a', edgeH: 2, marks: '#64306e',
  })
  building(p, 206, 30, 90, true, 1)
  R(0, 20, 214, 114, '#6a3448')
  R(0, 20, 214, 4, '#e09068')
  R(0, 24, 214, 3, '#4a2438')
  R(0, 27, 6, 107, '#8a4658')
  R(208, 27, 6, 107, '#4a2438')
  marquee(p, 16, 38, 180, 38)
  R(12, 80, 188, 6, OUTLINE)
  R(12, 80, 188, 3, '#c9803c')
  poster(p, 10, 94, 0)
  poster(p, 38, 94, 1)
  poster(p, 66, 94, 2)
  R(96, 96, 56, 38, OUTLINE)
  R(98, 98, 24, 36, '#7d4634')
  R(124, 98, 26, 36, '#7d4634')
  R(100, 100, 20, 14, WINDOW_LIT)
  R(126, 100, 22, 14, WINDOW_LIT)
  R(159, 99, 24, 35, OUTLINE)
  R(160, 100, 22, 34, '#2c1450')
  R(160, 100, 22, 4, '#43235f')
  R(166, 106, 10, 4, '#c9283c')
  R(167, 107, 8, 1, '#ff8c7c')
  // The yogurt shop.
  R(214, 76, 106, 58, '#d8708c')
  R(214, 76, 106, 4, '#f4a0b4')
  R(214, 80, 106, 2, '#9c3c64')
  R(214, 82, 4, 52, '#f4a0b4')
  swirl(p, 296, 46)
  R(236, 84, 70, 18, OUTLINE)
  R(237, 85, 68, 16, '#fff0f4')
  bigText(p, 'FROYO', 245, 87, 2, ROSE, false, false)
  for (let q = 214; q < 320; q += 10) {
    R(q, 104, 5, 7, '#e0407c')
    R(q + 5, 104, 5, 7, '#fffbe8')
  }
  R(240, 114, 44, 20, WINDOW_LIT)
  R(240, 114, 44, 5, LIGHT)
  R(290, 112, 20, 22, '#7d4634')
  R(293, 115, 14, 8, WINDOW_LIT)
  sidewalk(p, [])
  road(p)
  for (const x of [8, 66, 160, 236, 290]) walkStar(p, x, 149)
}
