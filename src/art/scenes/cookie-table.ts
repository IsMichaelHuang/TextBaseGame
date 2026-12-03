import { text } from './glyphs.ts'
import { money } from './props-inside.ts'
import { evening, scatter, snap, type Painter } from './sky.ts'
import { BOTTOM, OUTLINE, road, sidewalk } from './street.ts'
import { storefront } from './storefront.ts'

const BOX = [
  ['#7d1428', '#c9283c', '#f4625a'], ['#1e3a7a', '#2c62b8', '#5c9ce8'],
  ['#a8691e', '#f0b42c', '#fff08a'], ['#1d4a32', '#327a46', '#62b060'],
  ['#3c2468', '#643c9c', '#9468cc'], ['#9c2454', '#e0407c', '#ff9cc0'],
]
const TABLE_TOP = 114

/** One box of cookies: a lid, a label and a round cookie on it. */
function box(p: Painter, x: number, y: number, n: number) {
  const R = snap(p)
  const [dark, base, light] = BOX[n % BOX.length]
  R(x - 1, y - 1, 13, 17, OUTLINE)
  R(x, y, 11, 15, base)
  R(x, y, 11, 2, light)
  R(x + 9, y, 2, 15, dark)
  R(x, y + 13, 11, 2, dark)
  R(x + 2, y + 5, 7, 6, '#fffbe8')
  R(x + 3, y + 6, 5, 4, '#b88850')
  R(x + 4, y + 7, 1, 1, '#6b3c2a')
  R(x + 6, y + 8, 1, 1, '#6b3c2a')
}

/** A pyramid of boxes. The widths are the boxes in each level. */
function pile(p: Painter, cx: number, levels: number[], seed: number) {
  levels.forEach((count, k) => {
    const y = TABLE_TOP - 16 * (k + 1)
    const x0 = cx - (count * 12 - 1) / 2
    for (let i = 0; i < count; i++)
      box(p, (x0 + i * 12) | 0, y, scatter(seed + k * 7 + i, 6))
  })
}

/** The table, with a green cloth that hangs to the ground. */
function table(p: Painter) {
  const R = snap(p)
  R(8, TABLE_TOP - 1, 184, 7, OUTLINE)
  R(9, TABLE_TOP, 182, 5, '#e2bc80')
  R(9, TABLE_TOP, 182, 1, '#fff08a')
  R(8, TABLE_TOP + 5, 184, 28, OUTLINE)
  R(9, TABLE_TOP + 6, 182, 26, '#327a46')
  for (let x = 9; x < 191; x += 12) {
    R(x, TABLE_TOP + 6, 2, 26, '#1d4a32')
    R(x + 2, TABLE_TOP + 6, 1, 26, '#62b060')
  }
  R(9, TABLE_TOP + 6, 182, 2, '#62b060')
  R(8, TABLE_TOP + 31, 184, 3, OUTLINE)
  for (let x = 9; x < 191; x += 6) R(x, TABLE_TOP + 32, 4, 1, OUTLINE)
}

/** The banner between two poles. */
function banner(p: Painter) {
  const R = snap(p)
  for (const x of [10, 188]) {
    R(x - 1, 30, 5, BOTTOM - 28, OUTLINE)
    R(x, 31, 3, BOTTOM - 30, '#7c5c80')
    R(x, 31, 1, BOTTOM - 30, '#a888a8')
  }
  R(12, 36, 178, 24, OUTLINE)
  R(13, 37, 176, 22, '#fffbe8')
  R(13, 37, 176, 2, '#ffffff')
  R(13, 57, 176, 2, '#b8a488')
  for (let x = 13; x < 189; x += 8) {
    R(x, 59, 4, 3, OUTLINE)
    R(x + 4, 59, 4, 3, OUTLINE)
    R(x, 59, 4, 2, '#c9283c')
    R(x + 4, 59, 4, 2, '#fffbe8')
  }
  text(p, 'COOKIES', 38, 42, 3, '#c9283c', '#7d1428')
  money(p, '5', 134, 42, 3, '#327a46')
}

/** The scouts sell cookies in front of the restaurant, at dusk. */
export function cookieTable(p: Painter) {
  evening(p, [150, 100, 22], [
    [26, 10, [[0, 0, 20, 5], [14, -4, 12, 6], [30, 1, 18, 4]]],
    [226, 14, [[0, 0, 24, 4], [-14, 1, 14, 3]]],
  ])
  storefront(p, 212, 108, true)
  sidewalk(p, [64, 132, 244])
  road(p)
  banner(p)
  pile(p, 42, [4, 3, 2], 1)
  pile(p, 106, [5, 4, 3], 40)
  pile(p, 166, [3, 2], 80)
  table(p)
}
