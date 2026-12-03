import { signpost, zebra } from './props.ts'
import { cloud, hills, sky, snap, SUNSET, sun, type Painter } from './sky.ts'
import { building, palm, sidewalk, WINDOW_LIT } from './street.ts'

/** A tall water tower on a roof. */
function tower(p: Painter, x: number, y: number) {
  const R = snap(p)
  R(x - 1, y - 14, 18, 15, '#1b1126')
  R(x, y - 13, 16, 13, '#7d5634')
  R(x, y - 13, 16, 3, '#b88850')
  R(x + 1, y - 16, 14, 3, '#1b1126')
  R(x + 2, y - 15, 12, 2, '#5c3430')
  for (const q of [x + 1, x + 13]) R(q, y, 2, 6, '#1b1126')
}

/** A street corner. Streets leave to the left, the right and ahead. */
export function crossroads(p: Painter) {
  const R = snap(p)
  sky(p, SUNSET)
  sun(p, 160, 108, 20)
  cloud(p, 30, 22, [[0, 0, 22, 5], [16, -4, 12, 6], [32, 1, 18, 4]])
  cloud(p, 188, 30, [[0, 0, 24, 4], [-14, 1, 14, 3]])
  hills(p, {
    base: 30, slow: [8, 37, 2], fast: [3, 13, 1],
    color: '#7a3668', edge: '#c4607a', edgeH: 2, marks: '#64306e',
  })
  // The street ahead goes to the sun. Small dark buildings line it.
  building(p, 108, 22, 34, true, 1)
  building(p, 128, 16, 24, true, 2)
  building(p, 180, 22, 30, true, 3)
  building(p, 198, 18, 40, true, 0)
  for (let y = 118; y < 134; y++) {
    const half = (4 + (y - 118) * 2.2) | 0
    R(160 - half, y, half * 2, 1, '#352848')
    R(160 - half, y, 1, 1, '#64486c')
    R(160 + half - 1, y, 1, 1, '#64486c')
    if (y % 4 < 2 && y > 121) R(159, y, 2, 1, '#f0b42c')
  }
  building(p, 0, 70, 104, true, 3)
  tower(p, 20, 30)
  building(p, 70, 40, 62, false, 1)
  building(p, 232, 88, 84, false, 2)
  palm(p, 214, 62, -1)
  sidewalk(p, [])
  R(0, 147, 320, 33, '#352848')
  R(0, 147, 320, 3, '#64486c')
  zebra(p, 118, 153, 84, 20)
  signpost(p, 280, 18, 146)
  for (let x = 0; x < 320; x += 30) R(x, 176, 14, 2, WINDOW_LIT)
}
