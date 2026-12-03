import { blob } from './props.ts'
import { mcDonald } from './props-inside.ts'
import { snap, type Painter } from './sky.ts'
import { BOTTOM, LIGHT, OUTLINE, WINDOW_LIT } from './street.ts'

const DAY = {
  wall: '#f0e2c0', trim: '#b8a488', glass: WINDOW_LIT, top: LIGHT,
  roof: '#c9283c', roofHi: '#f4625a', roofLo: '#7d1428',
  panel: '#4c1434', word: '#f0b42c', wordShade: '#a8691e', base: '#8a4658',
  door: '#7d4634',
}
const NIGHT = {
  wall: '#26304a', trim: '#141c30', glass: '#0c1220', top: '#1c2840',
  roof: '#4a2a44', roofHi: '#6a4a68', roofLo: '#2a1a30',
  panel: '#141c30', word: '#46506a', wordShade: '#0c1220', base: '#1c2438',
  door: '#2a2030',
}

/**
 * The front of the restaurant: a red roof, a sign, big windows and a
 * door. Lit, it glows. Not lit, it is dark. The x is the left edge.
 */
export function storefront(p: Painter, x: number, w: number, lit: boolean) {
  const R = snap(p)
  const c = lit ? DAY : NIGHT
  R(x + 12, 38, w - 24, 8, OUTLINE)
  R(x + 13, 39, w - 26, 7, c.roof)
  R(x + 6, 45, w - 12, 9, OUTLINE)
  R(x + 7, 46, w - 14, 8, c.roof)
  R(x, 53, w, 11, OUTLINE)
  R(x + 1, 54, w - 2, 9, c.roof)
  for (const [a, b, d] of [[13, 39, w - 26], [7, 46, w - 14], [1, 54, w - 2]])
    R(x + a, b, d, 1, c.roofHi)
  for (let q = x + 1; q < x + w - 1; q += 6) {
    R(q, 56, 1, 7, c.roofLo)
    R(q + 3, 48, 1, 6, c.roofLo)
  }
  R(x, 62, w, 72, OUTLINE)
  R(x + 1, 63, w - 2, 71, c.wall)
  R(x + 1, 63, w - 2, 2, c.trim)
  R(x + 1, 126, w - 2, 8, c.base)
  const sx = x + ((w - 76) >> 1)
  R(sx, 67, 76, 19, OUTLINE)
  R(sx + 2, 69, 72, 15, c.panel)
  mcDonald(p, sx + 4, 72, 2, c.word, c.wordShade)
  const doorX = x + w - 28
  const wins: [number, number][] = [[x + 6, 36], [x + 48, 30]]
  for (const [wx, ww] of wins) {
    R(wx - 1, 91, ww + 2, 34, OUTLINE)
    R(wx, 92, ww, 32, c.glass)
    R(wx, 92, ww, 5, c.top)
    R(wx + (ww >> 1), 92, 1, 32, lit ? c.trim : c.top)
    if (!lit) {
      R(wx + 3, 100, 8, 1, '#3a4e78')
      R(wx + 5, 103, 5, 1, '#3a4e78')
    }
  }
  if (lit) {
    R(x + 47, 121, 32, 10, OUTLINE)
    R(x + 48, 122, 30, 8, '#7d4634')
    for (let q = 0; q < 4; q++) blob(p, x + 54 + q * 7, 119, 4, 4, 'green')
  }
  R(doorX - 1, 95, 24, 39, OUTLINE)
  R(doorX, 96, 22, 38, c.door)
  R(doorX + 3, 99, 16, 20, c.glass)
  R(doorX + 3, 99, 16, 4, c.top)
  R(doorX + 17, 118, 2, 4, lit ? WINDOW_LIT : c.trim)
  R(doorX, BOTTOM - 1, 22, 1, OUTLINE)
}
