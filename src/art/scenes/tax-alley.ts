import { text } from './glyphs.ts'
import { building, neon, palm, road, sidewalk } from './street.ts'
import { cloud, hills, sky, SUNSET, sun, type Painter } from './sky.ts'

/** The street of the approved sheet. */
export function taxAlley(p: Painter) {
  sky(p, SUNSET)
  sun(p, 160, 100, 20)
  cloud(p, 40, 24, [[0, 0, 20, 5], [14, -4, 12, 6], [30, 1, 18, 4]])
  cloud(p, 232, 16, [[0, 0, 24, 5], [16, -4, 13, 6], [38, 1, 16, 4]])
  cloud(p, 118, 46, [[0, 0, 22, 3], [18, -2, 12, 4]])
  cloud(p, 262, 52, [[0, 0, 24, 3], [-14, 1, 14, 2]])
  hills(p, {
    base: 38, slow: [9, 41, 1], fast: [4, 17, 0],
    color: '#7a3668', edge: '#c4607a', edgeH: 2, marks: '#64306e',
  })
  text(p, 'HOLLYWOOD', 124, 84, 2, '#fffbe8', '#4c2450')
  hills(p, {
    base: 19, slow: [6, 23, 4], fast: [2, 7, 0],
    color: '#44205a', edge: '#7a3668', edgeH: 1,
  })
  building(p, 0, 74, 108, false, 0)
  building(p, 74, 36, 58, true, 1)
  building(p, 214, 34, 50, true, 2)
  building(p, 248, 72, 96, false, 3)
  neon(p, 268, 60, 'TAX')
  palm(p, 92, 56, 1)
  palm(p, 230, 48, -1)
  sidewalk(p, [34, 150, 276])
  road(p)
}
