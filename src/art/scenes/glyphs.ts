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

/** 5 by 7 pixels per letter, row by row. For big titles and signs. */
export const BIG: Record<string, string> = {
  B: '11110100011000111110100011000111110',
  D: '11110100011000110001100011000111110',
  E: '11111100001000011110100001000011111',
  F: '11111100001000011110100001000010000',
  I: '11111001000010000100001000010011111',
  J: '00111000100001000010000100101001100',
  L: '10000100001000010000100001000011111',
  M: '10001110111010110101100011000110001',
  N: '10001110011100110101100111001110001',
  O: '01110100011000110001100011000101110',
  R: '11110100011000111110101001001010001',
  S: '01111100001000001110000010000111110',
  T: '11111001000010000100001000010000100',
  V: '10001100011000110001100010101000100',
  W: '10001100011000110101101011101110001',
  Y: '10001100010101000100001000010000100',
}

/** Draws one big letter as dots. A smooth letter has 10 by 14 dots. */
export function bigDots(
  letter: string,
  draw: (col: number, row: number, above: boolean, below: boolean) => void,
  smooth = false,
) {
  const dots = BIG[letter]
  if (!dots) return
  const at = (c: number, r: number) =>
    c >= 0 && c < 5 && r >= 0 && r < 7 && dots[r * 5 + c] === '1'
  const on = smooth ? smoothAt(at) : at
  const [w, h] = smooth ? [10, 14] : [5, 7]
  for (let r = 0; r < h; r++)
    for (let c = 0; c < w; c++)
      if (on(c, r)) draw(c, r, r > 0 && on(c, r - 1), r < h - 1 && on(c, r + 1))
}

/** Doubles a letter and rounds its diagonal steps (Scale2x). */
function smoothAt(at: (c: number, r: number) => boolean) {
  return (x: number, y: number) => {
    const c = x >> 1
    const r = y >> 1
    const [P, U, D, L, Rt] = [
      at(c, r), at(c, r - 1), at(c, r + 1), at(c - 1, r), at(c + 1, r),
    ]
    const right = x & 1
    const down = y & 1
    if (!right && !down) return L === U && L !== D && U !== Rt ? U : P
    if (right && !down) return U === Rt && U !== L && Rt !== D ? Rt : P
    if (!right && down) return D === L && D !== Rt && L !== U ? L : P
    return Rt === D && Rt !== U && D !== L ? D : P
  }
}
