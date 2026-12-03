import { snap, type Painter } from './sky.ts'

/** 3 by 5 pixels per letter, row by row. */
export const GLYPHS: Record<string, string> = {
  A: '010101111101101',
  B: '110101110101110',
  C: '011100100100011',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '011100101101011',
  H: '101101111101101',
  I: '111010010010111',
  J: '001001001101010',
  K: '101101110101101',
  L: '100100100100111',
  M: '101111111101101',
  N: '111101101101101',
  O: '111101101101111',
  P: '111101111100100',
  Q: '111101101111001',
  R: '110101110101101',
  S: '011100010001110',
  T: '111010010010010',
  U: '101101101101111',
  V: '101101101101010',
  W: '101101111111101',
  X: '101101010101101',
  Y: '101101010010010',
  Z: '111001010100111',
  '0': '111101101101111',
  '1': '010110010010111',
  '2': '110001010100111',
  '3': '110001010001110',
  '4': '101101111001001',
  '5': '111100110001110',
  '6': '011100111101111',
  '7': '111001010010010',
  '8': '111101111101111',
  '9': '111101111001110',
  ' ': '000000000000000',
}

/** Pixel text. Every letter is 3 pixels wide, with a gap of 1. */
export function text(
  p: Painter,
  t: string,
  x: number,
  y: number,
  scale: number,
  color: string,
  shadow?: string,
) {
  const R = snap(p)
  ;[...t].forEach((letter, i) =>
    [...(GLYPHS[letter] ?? GLYPHS[' '])].forEach((dot, k) => {
      if (dot !== '1') return
      const px = x + i * 4 * scale + (k % 3) * scale
      const py = y + Math.floor(k / 3) * scale
      if (shadow) R(px + 1, py + 1, scale, scale, shadow)
      R(px, py, scale, scale, color)
    }),
  )
}
