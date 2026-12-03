// Small drawing helpers for the stage effects. They only draw. The
// state and the timing live in stage-effects.ts.
const OUTLINE = '#1b1126'
const IRON = '#2c2838'
const IRON_LIGHT = '#524c66'
const H = 180

/** The colors of the cookie table: dark, base and light. */
const BOX = [
  ['#7d1428', '#c9283c', '#f4625a'], ['#1e3a7a', '#2c62b8', '#5c9ce8'],
  ['#a8691e', '#f0b42c', '#fff08a'], ['#1d4a32', '#327a46', '#62b060'],
  ['#3c2468', '#643c9c', '#9468cc'], ['#9c2454', '#e0407c', '#ff9cc0'],
]
export const BOX_W = 12
export const BOX_H = 10
export const PILE_MAX = 12
const PILE_X = 246
const PILE_BOTTOM = 159
const PILE_COLS = 5

/** Where box k rests. The pile fills a row from the left, then climbs. */
export function boxSlot(k: number): { x: number; y: number } {
  return {
    x: PILE_X + (k % PILE_COLS) * (BOX_W + 1),
    y: PILE_BOTTOM - BOX_H - Math.floor(k / PILE_COLS) * (BOX_H + 1),
  }
}

/** One box of cookies, 12 by 10 pixels with a dark edge. */
export function paintBox(g: CanvasRenderingContext2D, x: number, y: number,
  n: number): void {
  const [dark, base, light] = BOX[n % BOX.length]
  const R = (c: string, a: number, b: number, w: number, h: number) => {
    g.fillStyle = c
    g.fillRect(x + a, y + b, w, h)
  }
  R(OUTLINE, 0, 0, BOX_W, BOX_H)
  R(base, 1, 1, 10, 8)
  R(light, 1, 1, 10, 2)
  R(dark, 9, 1, 2, 8)
  R(dark, 1, 7, 8, 2)
  R('#fffbe8', 3, 4, 5, 3)
  R('#6b3c2a', 5, 5, 1, 1)
}

const BAR_XS = [27, 91, 155, 219, 283]
const BAR_W = 10
const CROSS_Y = 70

/** Five bars and one crossbar. The offset moves them up or down. */
export function paintBars(g: CanvasRenderingContext2D, dy: number): void {
  g.fillStyle = OUTLINE
  for (const x of BAR_XS) g.fillRect(x - 1, dy, BAR_W + 2, H)
  g.fillRect(0, dy + CROSS_Y - 1, 320, 10)
  g.fillStyle = IRON
  for (const x of BAR_XS) g.fillRect(x, dy, BAR_W, H)
  g.fillRect(0, dy + CROSS_Y, 320, 8)
  g.fillStyle = IRON_LIGHT
  for (const x of BAR_XS) g.fillRect(x, dy, 2, H)
  g.fillRect(0, dy + CROSS_Y, 320, 1)
}

const WIDTHS = [6, 4, 2, 4]

/** A coin of 6 by 6 pixels. It turns: the width goes 6, 4, 2, 4. */
export function paintCoin(g: CanvasRenderingContext2D, cx: number, cy: number,
  turn: number, color: string): void {
  const w = WIDTHS[((turn % 4) + 4) % 4]
  const x = Math.round(cx) - 3 + (6 - w) / 2
  const y = Math.round(cy) - 3
  g.fillStyle = '#7a4a10'
  g.fillRect(x, y, w, 6)
  g.fillStyle = color
  if (w === 2) g.fillRect(x, y + 1, 2, 4)
  else g.fillRect(x + 1, y + 1, w - 2, 4)
  if (w === 6) {
    g.fillStyle = '#fff4b0'
    g.fillRect(x + 1, y + 1, 2, 1)
    g.fillRect(x + 1, y + 2, 1, 1)
  }
}

export function paintConfetti(g: CanvasRenderingContext2D, x: number,
  y: number, tall: boolean, color: string): void {
  g.fillStyle = color
  g.fillRect(Math.round(x), Math.round(y), 2, tall ? 3 : 2)
}
