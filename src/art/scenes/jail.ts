import { text } from './glyphs.ts'
import { cone, solid } from './props.ts'
import { scatter } from './props-inside.ts'
import { snap, type Painter } from './sky.ts'
import { BOTTOM, OUTLINE } from './street.ts'

const STONE = ['#625c72', '#6a6478', '#726c82']
const JOINT = '#443e54'
const IRON = '#2c2838'
const SUNSET = ['#43235f', '#8c3f78', '#dc6c70', '#f28c66', '#fbb066']

/** Gray stone blocks, set in staggered rows, in three tones. */
function wall(p: Painter) {
  const R = snap(p)
  R(0, 0, 320, BOTTOM, JOINT)
  for (let y = 0, row = 0; y < BOTTOM; y += 13, row++)
    for (let x = row % 2 ? -12 : 0, i = 0; x < 320; x += 24, i++) {
      const tone = STONE[scatter(row * 31 + i, 3)]
      const h = Math.min(12, BOTTOM - y)
      R(x + 1, y + 1, 22, h - 1, tone)
      R(x + 1, y + 1, 22, 1, '#8a849a')
      R(x + 1, y + h - 1, 22, 1, '#544e66')
      if (scatter(row * 7 + i, 4) === 0) R(x + 6, y + 5, 5, 1, '#544e66')
    }
  R(0, 0, 320, 8, OUTLINE)
  for (let x = 0; x < 320; x += 2) {
    R(x, 8, 1, 1, OUTLINE)
    R(x + 1, 9, 1, 1, OUTLINE)
    if (x % 4 === 0) R(x, 10, 1, 1, OUTLINE)
  }
}

/** A small window with bars, and the sunset behind them. */
function window(p: Painter) {
  const R = snap(p)
  R(142, 20, 48, 44, OUTLINE)
  R(144, 22, 44, 40, '#8a849a')
  R(146, 24, 40, 36, OUTLINE)
  SUNSET.forEach((c, i) => R(147, 25 + i * 7, 38, 7, c))
  R(160, 40, 12, 12, '#fff0b0')
  R(163, 43, 6, 6, '#fffbe0')
  for (let x = 152; x < 184; x += 8) {
    R(x - 1, 24, 4, 36, OUTLINE)
    R(x, 24, 2, 36, IRON)
    R(x, 24, 1, 36, '#524c66')
  }
  R(146, 41, 40, 3, OUTLINE)
  R(146, 42, 40, 1, IRON)
  R(140, 62, 52, 5, OUTLINE)
  R(141, 63, 50, 3, '#8a849a')
  R(141, 63, 50, 1, '#b4aec4')
  for (const x of [150, 176]) R(x, 67, 2, 6 + scatter(x, 8), '#544e66')
}

/** The light from the window, as dots on the wall and the floor. */
function shaft(p: Painter) {
  const R = snap(p)
  for (let y = 67; y < BOTTOM; y++)
    for (let x = 142 - (y - 67) * 0.5; x < 190 + (y - 67) * 0.2; x++)
      if ((((x | 0) + y) & 3) === 0) R(x, y, 1, 1, '#d9966c')
  for (let y = 138; y < 168; y++)
    for (let x = 96 + (y - 138); x < 196; x++)
      if ((((x | 0) + y * 2) & 7) === 0) R(x, y, 1, 1, '#d9966c')
}

/** A bunk bed with a thin blanket on each level. */
function bunk(p: Painter) {
  const R = snap(p)
  for (const x of [8, 80]) {
    R(x - 1, 56, 6, 78, OUTLINE)
    R(x, 57, 4, 77, '#524c66')
    R(x, 57, 1, 77, '#8a84a0')
  }
  for (const [y, blanket, tone] of [
    [86, '#7a8aa0', '#98a8be'], [114, '#8a6a58', '#a8846c'],
  ] as const) {
    R(6, y, 80, 6, OUTLINE)
    R(7, y + 1, 78, 3, '#524c66')
    R(8, y - 8, 76, 9, OUTLINE)
    R(9, y - 7, 74, 7, '#d8d0b8')
    R(9, y - 7, 74, 2, '#fffbe8')
    R(24, y - 6, 58, 6, blanket)
    R(24, y - 6, 58, 1, tone)
    for (let x = 30; x < 80; x += 12) R(x, y - 5, 1, 4, '#4c4458')
    R(10, y - 9, 12, 5, OUTLINE)
    R(11, y - 8, 10, 3, '#f0e8d8')
  }
  for (let y = 66; y < 130; y += 8) {
    R(70, y, 10, 1, OUTLINE)
    R(70, y + 1, 10, 1, '#524c66')
  }
  R(10, 122, 70, 12, '#2c2838')
}

/** Days on the wall, in groups of five. */
function tally(p: Painter) {
  const R = snap(p)
  for (let row = 0; row < 3; row++)
    for (let g = 0; g < 4; g++) {
      if (row * 4 + g > 10) break
      const x = 224 + g * 20
      const y = 36 + row * 18
      const bars = row * 4 + g === 10 ? 2 : 4
      for (let i = 0; i < bars; i++) {
        R(x + i * 4, y, 2, 12, '#2c2838')
        R(x + i * 4, y, 1, 12, '#8a849a')
      }
      if (bars === 4)
        for (let k = 0; k < 16; k++)
          R(x - 1 + k, y + 10 - (k >> 1), 2, 2, '#2c2838')
    }
}

/** A poster of paper, with the letters ADX. */
function poster(p: Painter) {
  const R = snap(p)
  R(90, 26, 48, 46, OUTLINE)
  R(91, 27, 46, 44, '#f0e2c0')
  R(91, 27, 46, 7, '#c9283c')
  R(91, 27, 46, 1, '#f4625a')
  text(p, 'ADX', 96, 39, 3, '#1b1126', '#b8a488')
  for (const y of [60, 64, 68]) R(96, y, 36 - (y % 3) * 4, 1, '#8a849a')
  R(96, 29, 3, 3, '#fffbe8')
  R(108, 29, 20, 3, '#fffbe8')
  for (const x of [88, 135]) R(x, 24, 6, 3, '#e0d0a0')
  R(134, 69, 4, 4, '#b8a488')
}

/** A steel toilet. */
function toilet(p: Painter) {
  const R = snap(p)
  solid(p, 258, 92, 28, 20, 'grey')
  R(262, 96, 20, 2, '#bcb8c4')
  R(268, 100, 8, 3, '#524c66')
  solid(p, 254, 112, 36, 8, 'grey')
  R(258, 120, 28, 14, OUTLINE)
  R(259, 120, 26, 13, '#888296')
  R(259, 120, 3, 13, '#bcb8c4')
  R(281, 120, 4, 13, '#565064')
  R(262, 111, 20, 1, '#17131f')
}

/** The floor: slabs of stone, wider toward the viewer, and a drain. */
function floor(p: Painter) {
  const R = snap(p)
  R(0, BOTTOM, 320, 46, '#58526a')
  R(0, BOTTOM, 320, 2, OUTLINE)
  const rows = [[136, 8], [144, 9], [153, 10], [163, 11], [174, 6]]
  rows.forEach(([y, h], k) => {
    const w = 30 + k * 10
    const start = 160 - Math.ceil(160 / w) * w
    for (let i = 0, x = start; x < 320; i++, x += w) {
      R(x, y, 1, h, '#3a3448')
      R(x + 1, y + 1, w - 1, 1, '#6a6480')
      if (i % 3 === k % 3) R(x + 3, y + 4, 6, 1, '#4c4660')
    }
    R(0, y, 320, 1, '#3a3448')
  })
  R(152, 148, 17, 6, OUTLINE)
  R(153, 149, 15, 4, '#17131f')
  for (let x = 155; x < 168; x += 3) R(x, 149, 1, 4, '#524c66')
}

/** A bare bulb in a cage, on a cord. */
function bulb(p: Painter) {
  const R = snap(p)
  R(204, 8, 1, 12, OUTLINE)
  R(199, 20, 11, 9, OUTLINE)
  R(200, 21, 9, 7, '#2c2838')
  R(201, 23, 7, 4, '#fff0b0')
  R(201, 23, 7, 1, '#ffffff')
  for (const x of [202, 204, 206]) R(x, 21, 1, 7, '#524c66')
}

/** A cell of stone, with a bunk, a window and days on the wall. */
export function jail(p: Painter) {
  wall(p)
  shaft(p)
  window(p)
  poster(p)
  tally(p)
  bunk(p)
  toilet(p)
  floor(p)
  cone(p, 204, 29, 45, 16)
  bulb(p)
}
