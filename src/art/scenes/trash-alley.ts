import { text } from './glyphs.ts'
import { cone, lamp, pole, pool } from './props.ts'
import { bag, dumpster, laptopBox } from './props-street.ts'
import { sky, snap, type Painter } from './sky.ts'
import { BOTTOM, LIGHT, OUTLINE, WINDOW_LIT } from './street.ts'

const BRICK = {
  left: ['#4a2438', '#6a3448', '#8a4658'],
  right: ['#3e1e34', '#5e2c4c', '#7a3a58'],
}
/** The width of each brick wall. */
const WALL = 96
const IRON = '#2c2838'

function wall(p: Painter, x: number, w: number, side: 'left' | 'right') {
  const R = snap(p)
  const [dark, base, light] = BRICK[side]
  R(x, 0, w, BOTTOM, base)
  for (let y = 0; y < BOTTOM; y += 6) {
    R(x, y + 5, w, 1, dark)
    for (let q = x + (y % 12 ? 0 : 8); q < x + w; q += 16) R(q, y, 1, 6, dark)
  }
  for (let y = 2; y < BOTTOM; y += 12)
    for (let q = x + 3; q < x + w; q += 16) R(q, y, 6, 1, light)
  const edge = side === 'left' ? x + w - 3 : x
  R(edge, 0, 3, BOTTOM, side === 'left' ? dark : OUTLINE)
}

/** A fire escape: floors, rails and ladders, on the left wall. */
function fireEscape(p: Painter, x: number, w: number) {
  const R = snap(p)
  for (const y of [18, 50, 82]) {
    R(x - 1, y - 1, w + 2, 5, OUTLINE)
    R(x, y, w, 3, IRON)
    R(x, y, w, 1, '#524c66')
    R(x - 1, y - 11, w + 2, 1, OUTLINE)
    R(x, y - 10, w, 1, '#524c66')
    for (let q = x; q < x + w; q += 5) R(q, y - 10, 1, 10, IRON)
  }
  for (const [lx, y] of [[x + 6, 21], [x + w - 12, 53]]) {
    R(lx - 1, y, 12, 30, OUTLINE)
    R(lx, y, 1, 30, '#524c66')
    R(lx + 9, y, 1, 30, '#524c66')
    for (let q = y + 3; q < y + 30; q += 5) R(lx, q, 10, 1, '#524c66')
  }
  R(x + w - 4, 82, 3, 8, IRON)
}

/** A puddle with the sky in it. */
function puddle(p: Painter, x: number, y: number, w: number) {
  const R = snap(p)
  R(x + 4, y, w - 8, 1, '#8c3f78')
  R(x + 1, y + 1, w - 2, 1, '#dc6c70')
  R(x, y + 2, w, 2, '#dc6c70')
  R(x + 3, y + 2, w / 2, 1, '#fbb066')
  R(x + 1, y + 4, w - 2, 1, '#8c3f78')
  R(x + 5, y + 5, w - 10, 1, '#4c3a60')
}

/** The wires, the back wall, the door and a roof against the sky. */
function backdrop(p: Painter) {
  const R = snap(p)
  sky(p, ['#43235f', '#8c3f78', '#dc6c70', '#fbb066'])
  R(0, 56, 320, BOTTOM - 56, '#2a1a4e')
  R(WALL, 56, 320 - WALL * 2, BOTTOM - 56, '#4a2a68')
  R(WALL, 56, 320 - WALL * 2, 3, '#8c5c9c')
  R(WALL, 59, 320 - WALL * 2, 2, '#341c50')
  for (let y = 66; y < BOTTOM; y += 5)
    for (let x = 100 + (y % 10 ? 0 : 6); x < 222; x += 12)
      R(x, y, 5, 1, '#3e2a60')
  R(104, 22, 12, 34, '#341c50')
  R(106, 18, 8, 5, '#341c50')
  R(196, 36, 20, 20, '#341c50')
  for (const x of [112, 142, 192]) {
    R(x - 1, 72, 12, 17, OUTLINE)
    R(x, 73, 10, 15, x === 142 ? WINDOW_LIT : '#2a1c4c')
    R(x, 73, 10, 4, x === 142 ? LIGHT : '#3e3068')
    R(x + 4, 73, 1, 15, OUTLINE)
  }
  R(158, 96, 16, 38, OUTLINE)
  R(159, 97, 14, 37, '#7d4634')
  R(160, 98, 12, 3, '#a8691e')
  R(170, 114, 2, 2, WINDOW_LIT)
  for (let x = WALL; x < 320 - WALL; x++)
    R(x, 30 + Math.sin(x / 40) * 6, 1, 1, OUTLINE)
}

/** An alley between two tall brick walls, with a strip of sky. */
export function trashAlley(p: Painter) {
  const R = snap(p)
  backdrop(p)
  wall(p, 0, WALL, 'left')
  wall(p, 320 - WALL, WALL, 'right')
  fireEscape(p, 14, 66)
  pole(p, 87, 0, BOTTOM)
  R(88, 100, 8, 2, OUTLINE)
  R(88, 100, 8, 1, '#7c5c80')
  pole(p, 233, 30, BOTTOM)
  const lx = lamp(p, 280, 44, BOTTOM, -1)
  cone(p, lx, 52, 82, 36)
  R(250, 74, 66, 22, OUTLINE)
  R(251, 75, 64, 20, '#f0e2c0')
  R(251, 75, 64, 2, '#fffbe8')
  R(251, 93, 64, 2, '#b8a488')
  R(278, 70, 10, 5, '#b8a488')
  text(p, 'ALGO PRO', 252, 79, 2, '#1b1126')
  R(0, BOTTOM, 320, 46, '#3a2a52')
  R(0, BOTTOM, 320, 3, '#1b1126')
  for (let y = 137; y < 164; y += 2)
    for (let i = -9; i < 10; i++)
      if ((i + y) % 4) R(160 + i * (y - 104) * 0.85, y, 1, 1, '#4c3a60')
  R(0, 150, 320, 1, '#2c2040')
  R(0, 165, 320, 15, '#2c2040')
  R(0, 165, 320, 1, '#4c3a60')
  pool(p, lx + 6, 140, 40, 9)
  puddle(p, 20, 168, 38)
  puddle(p, 150, 172, 30)
  puddle(p, 262, 168, 26)
  dumpster(p, 8, 118, 70)
  bag(p, 20, 120, 8)
  bag(p, 40, 120, 9)
  bag(p, 84, 162, 9)
  bag(p, 70, 168, 8)
  laptopBox(p, 262, 130)
}
