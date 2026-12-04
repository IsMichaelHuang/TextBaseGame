import { bigText, type Face } from './lettering.ts'
import { text } from './glyphs.ts'
import { blob, cone, solid } from './props.ts'
import {
  balloon, burger, cup, fries, mcDonald, money, pendant,
} from './props-inside.ts'
import { scatter, snap, type Painter } from './sky.ts'
import { BOTTOM, OUTLINE } from './street.ts'

const COUNTER = 108
const TOP: Face = ['#a8691e', '#f0b42c', '#fff08a']

/** Ceiling, red wall and the tiles behind the counter. */
function room(p: Painter) {
  const R = snap(p)
  R(0, 0, 320, 12, '#4a2438')
  for (let x = 0; x < 320; x += 40) R(x, 0, 2, 12, '#341a2c')
  R(0, 12, 320, 2, '#e09068')
  R(0, 14, 320, 2, OUTLINE)
  R(0, 16, 320, COUNTER - 16, '#a8283c')
  for (let y = 18; y < 72; y += 6)
    for (let x = (y % 12 ? 0 : 8); x < 320; x += 16)
      R(x, y, 2, 2, '#c33a4c')
  R(0, 70, 320, 2, OUTLINE)
  R(0, 72, 320, 4, '#e09068')
  R(0, 76, 320, COUNTER - 76, '#f0e2c0')
  for (let y = 76; y < COUNTER; y += 8) R(0, y + 7, 320, 1, '#c8b898')
  for (let y = 76; y < COUNTER; y += 8)
    for (let x = (y % 16 ? 0 : 8); x < 320; x += 16)
      R(x, y, 1, 8, '#c8b898')
  for (let y = 76; y < COUNTER; y += 16) R(0, y, 320, 1, '#fffbe8')
}

/** The sign above the counter, with plain letters on a dark panel. */
function sign(p: Painter) {
  const R = snap(p)
  R(96, 16, 128, 22, OUTLINE)
  R(97, 17, 126, 20, '#f0b42c')
  R(99, 19, 122, 16, '#4c1434')
  mcDonald(p, 110, 19, 3, '#f0b42c', '#a8691e')
}

/** A round clock on the wall. */
function clock(p: Painter) {
  const R = snap(p)
  blob(p, 249, 52, 9, 9, 'white')
  R(249, 46, 1, 7, OUTLINE)
  R(249, 52, 5, 1, OUTLINE)
  R(249, 52, 1, 1, '#c9283c')
}

/** The menu: three pictures, each with its price. */
function menu(p: Painter) {
  const R = snap(p)
  R(20, 42, 134, 44, OUTLINE)
  R(21, 43, 132, 42, '#f0b42c')
  R(23, 45, 128, 39, '#2c1a30')
  R(23, 45, 128, 3, '#4c3454')
  const items: [(p: Painter, x: number, y: number) => void, string][] = [
    [burger, '3'], [fries, '2'], [cup, '1'],
  ]
  items.forEach(([paint, price], i) => {
    const cx = 44 + i * 43
    paint(p, cx, 51)
    R(cx - 12, 68, 25, 15, '#c9283c')
    R(cx - 12, 68, 25, 1, '#f4625a')
    money(p, price, cx - 6, 70, 2, '#fffbe8')
    if (i) R(cx - 22, 45, 1, 38, '#4c3454')
  })
}

/** A tall soda machine with flavor buttons and a cup under the tap. */
function soda(p: Painter) {
  const R = snap(p)
  solid(p, 158, 50, 26, 58, 'blue')
  R(160, 53, 22, 9, OUTLINE)
  text(p, 'SODA', 161, 55, 1, '#fffbe8')
  for (let i = 0; i < 3; i++) {
    R(161 + i * 7, 66, 6, 8, OUTLINE)
    R(162 + i * 7, 67, 4, 6, ['#c9283c', '#62b060', '#f0b42c'][i])
    R(162 + i * 7, 67, 4, 1, '#fffbe8')
  }
  R(161, 78, 20, 16, OUTLINE)
  R(162, 79, 18, 14, '#17131f')
  R(166, 80, 3, 5, '#7c5c80')
  R(173, 80, 3, 5, '#7c5c80')
  cup(p, 171, 83)
  R(160, 96, 22, 3, '#2c2838')
  R(160, 96, 22, 1, '#8a84a0')
}

/** The fryer with two baskets that hold fries. */
function fryer(p: Painter) {
  const R = snap(p)
  solid(p, 262, 70, 38, 38, 'grey')
  R(262, 64, 38, 6, OUTLINE)
  R(264, 66, 34, 3, '#bcb8c4')
  for (const x of [266, 282]) {
    R(x - 1, 72, 16, 12, OUTLINE)
    R(x, 73, 14, 10, '#524c66')
    R(x + 1, 73, 12, 4, '#f0b42c')
    R(x + 1, 73, 12, 1, '#fff08a')
    R(x + 3, 70, 2, 4, OUTLINE)
    R(x + 3, 62, 2, 8, OUTLINE)
    R(x + 4, 62, 1, 8, '#2c2838')
  }
  for (let i = 0; i < 4; i++) {
    R(268 + i * 8, 90, 5, 8, OUTLINE)
    R(269 + i * 8, 91, 3, 6, '#46485f')
  }
  R(292, 86, 3, 3, '#f4625a')
}

/** The register, with a lit screen, and the tray with a meal. */
function counterTop(p: Painter) {
  const R = snap(p)
  solid(p, 34, 103, 54, 5, 'red')
  burger(p, 48, 89)
  fries(p, 64, 88)
  cup(p, 79, 88)
  solid(p, 236, 99, 24, 9, 'grey')
  R(240, 82, 17, 14, OUTLINE)
  R(241, 83, 15, 12, '#17131f')
  R(243, 85, 11, 6, '#62b060')
  R(243, 85, 11, 1, '#b4f0a0')
  R(245, 87, 3, 3, '#17131f')
  R(250, 87, 3, 3, '#17131f')
  R(246, 96, 2, 4, OUTLINE)
  for (let i = 0; i < 4; i++) R(239 + i * 5, 102, 3, 2, '#fffbe8')
}

/** The counter, in front of the wall. The people stand before it. */
function counter(p: Painter) {
  const R = snap(p)
  R(0, COUNTER - 1, 320, 8, OUTLINE)
  R(0, COUNTER, 320, 5, '#e8d8b8')
  R(0, COUNTER, 320, 1, '#fffbe8')
  R(0, COUNTER + 5, 320, 1, '#b8a488')
  R(0, 114, 320, 20, '#7d1428')
  for (let x = 0; x < 320; x += 40) {
    R(x + 4, 118, 32, 12, '#a8283c')
    R(x + 4, 118, 32, 1, '#d8505a')
    R(x + 4, 129, 32, 1, '#4c1434')
    R(x + 20, 118, 1, 12, '#7d1428')
  }
  R(0, 130, 320, 4, '#2c1a30')
}

/** A floor of checks, wider toward the viewer. */
function floor(p: Painter) {
  const R = snap(p)
  R(0, BOTTOM, 320, 1, OUTLINE)
  const rows = [[135, 7], [142, 8], [150, 9], [159, 10], [169, 11]]
  rows.forEach(([y, h], k) => {
    const w = 16 + k * 5
    const start = 160 - Math.ceil(160 / w) * w
    for (let i = 0, x = start; x < 320; i++, x += w)
      R(x, y, w, h, (i + k) % 2 ? '#d8c8a8' : '#9c2430')
    R(0, y, 320, 1, '#2c1a30')
  })
  for (let x = 0; x < 320; x += 4) R(x, 135, 2, 1, '#b8a488')
}

/** The lamps hang from the ceiling and throw light on the room. */
function lamps(p: Painter) {
  for (const x of [8, 232, 298]) {
    cone(p, x, 31, 30, 12)
    pendant(p, x, 12)
  }
}

/** A string of flags along a sag from one point to another. */
function garland(p: Painter, x0: number, x1: number) {
  const R = snap(p)
  const colors = ['#c9283c', '#f0b42c', '#2c62b8', '#62b060']
  for (let x = x0; x < x1; x++) {
    const sag = Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 9
    const y = (17 + sag) | 0
    R(x, y, 1, 2, OUTLINE)
    if ((x - x0) % 6 === 3) {
      const c = colors[((x - x0) / 6 | 0) % 4]
      R(x - 2, y + 2, 6, 5, OUTLINE)
      R(x - 1, y + 2, 4, 4, c)
      R(x, y + 6, 2, 2, OUTLINE)
    }
  }
}

/** The banner, the balloons, the garland and the confetti. */
function party(p: Painter) {
  const R = snap(p)
  garland(p, 0, 96)
  garland(p, 224, 320)
  for (const [x, y, m] of [
    [14, 44, 'red'], [24, 34, 'gold'], [8, 30, 'blue'],
    [304, 46, 'green'], [292, 34, 'purple'], [312, 32, 'red'],
  ] as const) balloon(p, x, y, m, 100 - y)
  R(86, 54, 140, 30, OUTLINE)
  R(87, 55, 138, 28, '#c9283c')
  R(87, 55, 138, 2, '#f4625a')
  R(87, 81, 138, 2, '#7d1428')
  for (const x of [92, 220]) R(x, 44, 2, 11, '#d8d6e8')
  bigText(p, 'HIRED!', 103, 60, 3, { face: TOP, shadow: false })
  const bits = ['#f4625a', '#ffd06c', '#5c9ce8', '#62b060', '#ffffff']
  for (let i = 0; i < 90; i++) {
    const x = scatter(i * 3, 318)
    const y = i < 60 ? 136 + scatter(i * 5 + 1, 42) : 84 + scatter(i, 48)
    R(x, y, 2 + (i % 2), 1 + (i % 2), bits[i % 5])
  }
}

/** The restaurant inside. With partyOn, it is dressed for a party. */
export function diner(p: Painter, partyOn = false) {
  room(p)
  sign(p)
  menu(p)
  clock(p)
  soda(p)
  fryer(p)
  counterTop(p)
  counter(p)
  floor(p)
  if (partyOn) party(p)
  else lamps(p)
}

export const restaurant = (p: Painter) => diner(p)
