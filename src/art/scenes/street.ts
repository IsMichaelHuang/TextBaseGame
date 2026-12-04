import { text } from './glyphs.ts'
import { snap, type Painter } from './sky.ts'

/** The outline color of the characters. */
export const OUTLINE = '#1b1126'
export const BOTTOM = 134
const SHOP_TOP = 102
export const LIGHT = '#fff0b0'
export const WINDOW_LIT = '#ffd06c'
export const LANTERN = '#f0b42c'
export const SIDEWALK_LINE = '#7c5c80'
export const WALL_DARK = '#5e2c4c'

interface Wall {
  wall: string
  light: string
  dark: string
  top: string
}
const NEAR: Wall = {
  wall: '#8a4658', light: '#b0645e', dark: WALL_DARK, top: '#e09068',
}
const FAR: Wall = {
  wall: '#4a2a68', light: '#64407e', dark: '#341c50', top: '#8c5c9c',
}

function shop(p: Painter, x: number, w: number, n: number) {
  const R = snap(p)
  R(x, SHOP_TOP, w, 32, '#3a1c40')
  for (let q = x; q < x + w; q += 8) {
    R(q, SHOP_TOP, 4, 7, n ? '#2c62b8' : '#c9283c')
    R(q + 4, SHOP_TOP, 4, 7, '#fffbe8')
    R(q, 109, 4, 2, n ? '#1e3a7a' : '#7d1428')
    R(q + 4, 109, 4, 2, '#d8c8d0')
  }
  R(x + 6, 114, 32, 15, WINDOW_LIT)
  R(x + 6, 114, 32, 4, LIGHT)
  R(x + 21, 114, 2, 15, WALL_DARK)
  for (let q = 9; q < 36; q += 7) R(x + q, 123, 4, 6, '#c9803c')
  R(x + 46, 113, 14, 21, '#7d4634')
  R(x + 48, 115, 10, 9, WINDOW_LIT)
  R(x + 57, 125, 2, 2, WINDOW_LIT)
}

/**
 * A building. A near one has a shop and big windows. A far one is dark.
 * The number n picks which windows glow, and the color of the awning.
 */
export function building(
  p: Painter,
  x: number,
  w: number,
  h: number,
  far: boolean,
  n: number,
) {
  const R = snap(p)
  const t = BOTTOM - h
  const { wall, light, dark, top } = far ? FAR : NEAR
  R(x, t, w, h, wall)
  R(x, t, 3, h, light)
  R(x + w - 5, t, 5, h, dark)
  for (let y = t + 8; y < BOTTOM; y += 4)
    for (let q = x + 4 + (y % 8 ? 0 : 4); q < x + w - 8; q += 11)
      R(q, y, 4, 1, dark)
  R(x - 2 < 0 ? 0 : x - 2, t, w + 4, 5, light)
  R(x, t + 5, w, 2, dark)
  R(x, t, w, 1, top)
  const [W, H, stepY, stepX, end] = far
    ? [5, 7, 13, 11, 122]
    : [8, 11, 19, 15, 92]
  for (let y = t + 13, j = 0; y < end; y += stepY, j++)
    for (let q = x + 8, i = 0; q < x + w - 11; q += stepX, i++) {
      const on = (i * 5 + j * 3 + n * 2) % 4 < 2
      R(q - 1, y - 1, W + 2, H + 2, dark)
      R(q, y, W, H, on ? WINDOW_LIT : '#2a1c4c')
      R(q, y, W, H >> 1, on ? LIGHT : '#3e3068')
      R(q + (W >> 1), y, 1, H, dark)
      R(q - 1, y + H + 1, W + 2, 1, light)
    }
  if (!far) shop(p, x, w, n)
}

/** A lit sign with a word. Its width follows the word. */
export function neon(p: Painter, x: number, y: number, word: string) {
  const R = snap(p)
  R(x, y, word.length * 8 + 14, 18, OUTLINE)
  R(x + 1, y + 1, word.length * 8 + 12, 16, '#4c1434')
  text(p, word, x + 7, y + 4, 2, '#ff7c9c', '#9c2454')
}

/** A palm tree. The lean is 1 or -1. The trunk ends at the bottom row. */
export function palm(
  p: Painter,
  x: number,
  top: number,
  lean: number,
  bottom = BOTTOM + 3,
  size = 1,
) {
  const R = snap(p)
  for (let y = top; y < bottom; y++) {
    const q = x + Math.sin((y - top) / 26) * 4 * lean
    const ring = y % 5 === 0
    R(q - 1, y, 5, 1, OUTLINE)
    R(q, y, 3, 1, ring ? '#5c3430' : '#9c6040')
    R(q, y, 1, 1, ring ? '#7a4638' : '#d0905c')
  }
  for (let pass = 0; pass < 2; pass++)
    for (let f = 0; f < 9; f++) {
      const angle = -3.5 + f * 0.48
      for (let k = 0; k < 26 * size; k += 0.5) {
        const q = k / (26 * size)
        const X = x + 1 + Math.cos(angle) * k
        const Y = top + Math.sin(angle) * k * 0.65 + q * q * 18 * size
        const len = (Math.sin(q * 3) * 6 * size + 1) | 0
        if (!pass) R(X - 1, Y - 1, 3, len + 2, OUTLINE)
        else {
          R(X, Y, 1, len, (k | 0) % 3 ? '#1d6a4c' : '#144438')
          R(X, Y, 1, 2, '#52b05c')
        }
      }
    }
}

/** The pavement with a star at each x, and the curb. */
export function sidewalk(p: Painter, stars: number[]) {
  const R = snap(p)
  R(0, BOTTOM, 320, 30, '#a8849c')
  R(0, BOTTOM, 320, 2, '#e4b4b4')
  R(0, 136, 320, 1, SIDEWALK_LINE)
  for (let y = 137; y < 164; y++)
    for (let i = -9; i < 10; i++)
      R(160 + i * (y - 104) * 0.85, y, 1, 1, SIDEWALK_LINE)
  R(0, 146, 320, 1, SIDEWALK_LINE)
  R(0, 147, 320, 1, '#bc98a8')
  const star = [[6, 0, 2], [5, 1, 4], [0, 2, 14], [2, 3, 10], [3, 4, 8],
    [2, 5, 4], [8, 5, 4]]
  stars.forEach((x) =>
    star.forEach(([a, b, w]) =>
      R(x + a, 151 + b, w, 1, b === 2 ? WINDOW_LIT : '#e05c7c'),
    ),
  )
  R(0, 162, 320, 3, '#d8b0b0')
}

/** The road, with small marks and a dashed lane line. */
export function road(p: Painter) {
  const R = snap(p)
  R(0, 165, 320, 3, '#64486c')
  R(0, 168, 320, 12, '#352848')
  for (let x = 0; x < 320; x += 7)
    R((x * 1.7) % 320, 170 + (x % 9), 2, 1, '#4c3a60')
  for (let x = 10; x < 320; x += 44) R(x, 173, 22, 2, LANTERN)
}
