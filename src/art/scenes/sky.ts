export interface Painter {
  rect(x: number, y: number, w: number, h: number, color: string): void
}

/** A rect that rounds x and y down, as the approved sheet does. */
export const snap =
  (p: Painter) => (x: number, y: number, w: number, h: number, c: string) =>
    p.rect(x | 0, y | 0, w, h, c)

/** A number that looks random but is always the same for the same n. */
export function scatter(n: number, max: number) {
  return Math.abs(Math.imul(n + 1, 2654435761) >>> 7) % max
}

export const SUNSET = [
  '#2a1a4e', '#43235f', '#64306e', '#8c3f78', '#b85378',
  '#dc6c70', '#f28c66', '#fbb066', '#fdd27c',
]

/** Bands of 14 rows. Each band edge has a dotted line. */
export function sky(p: Painter, colors: string[]) {
  const R = snap(p)
  colors.forEach((c, i) => {
    R(0, i * 14, 320, 14, c)
    if (!i) return
    for (let x = 0; x < 320; x += 2) {
      R(x, i * 14 - 1, 1, 1, c)
      R(x + 1, i * 14 - 2, 1, 1, c)
      if (x % 4 === 0) R(x, i * 14 - 3, 1, 1, c)
    }
  })
}

/** A disc with a bright core. */
export function sun(p: Painter, cx: number, cy: number, r: number) {
  const R = snap(p)
  for (let y = -r; y <= r; y++) {
    const w = Math.sqrt(r * r - y * y) | 0
    R(cx - w, cy + y, w * 2, 1, '#fff0b0')
    if (y > -r * 0.7) {
      const inner = Math.max(0, w * 2 - r / 2)
      R(cx - w + r / 4, cy + y, inner, 1, '#fffbe0')
    }
  }
}

/** Ellipses as [x, y, radius x, radius y], from the cloud center. */
export type Puffs = [number, number, number, number][]

/** Cloud colors: the lit edge, the second band, the top, the body. */
export type CloudTones = readonly [string, string, string, string]
const DUSK: CloudTones = ['#ffc07c', '#e8747c', '#6c3a80', '#a04c84']

export function cloud(
  p: Painter,
  cx: number,
  cy: number,
  puffs: Puffs,
  tones: CloudTones = DUSK,
) {
  const R = snap(p)
  const inside = (x: number, y: number) =>
    puffs.some(([a, b, r, s]) => ((x - a) / r) ** 2 + ((y - b) / s) ** 2 <= 1)
  for (let y = -12; y < 9; y++)
    for (let x = -34; x < 60; x++) {
      if (!inside(x, y)) continue
      const color = !inside(x, y + 1.6)
        ? tones[0]
        : !inside(x, y + 3.4)
          ? tones[1]
          : !inside(x, y - 1.5)
            ? tones[2]
            : tones[3]
      R(cx + x, cy + y, 1, 1, color)
    }
}

export interface HillShape {
  /** The base height, and two sine waves: [size, wave length, phase]. */
  base: number
  slow: [number, number, number]
  fast: [number, number, number]
  color: string
  edge: string
  /** The height of the edge line. */
  edgeH: number
  /** The color of small dark marks, if any. */
  marks?: string
}

/** A hill line that ends at row 134. */
export function hills(p: Painter, s: HillShape) {
  const R = snap(p)
  for (let x = 0; x < 320; x++) {
    const wave = ([a, k, o]: [number, number, number]) =>
      Math.sin(x / k + o) * a
    const h = (s.base + wave(s.slow) + wave(s.fast)) | 0
    R(x, 134 - h, 1, h, s.color)
    R(x, 134 - h, 1, s.edgeH, s.edge)
    if (s.marks && (x * 7 + h) % 5 === 0) R(x, 140 - h, 1, 5, s.marks)
  }
}

/** The clouds of an evening: [x, y, puffs] each. */
export type Clouds = [number, number, Puffs][]

/**
 * The evening behind most streets: sky, a low sun, clouds and one line of
 * hills that ends at row 134. The sun is [x, y, radius].
 */
export function evening(
  p: Painter,
  at: [number, number, number],
  clouds: Clouds,
) {
  sky(p, SUNSET)
  sun(p, ...at)
  clouds.forEach(([x, y, puffs]) => cloud(p, x, y, puffs))
  hills(p, {
    base: 30, slow: [8, 37, 2], fast: [3, 13, 1],
    color: '#7a3668', edge: '#c4607a', edgeH: 2, marks: '#64306e',
  })
}
