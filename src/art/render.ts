import { MATERIALS, OUTLINE, type MaterialId } from './materials.ts'

export type ShapeKind = 'ellipse' | 'limb' | 'polygon'
export interface ShapeOptions {
  shade?: [number, number]
  light?: [number, number]
  flat?: 0 | 1 | 2
  noLine?: boolean
}
export type Shape = readonly [
  ShapeKind,
  MaterialId,
  readonly number[],
  ShapeOptions?,
]
export type Dot = readonly [
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
]
export interface SpriteDef {
  width: number
  shapes: readonly Shape[]
  dots: readonly Dot[]
}
export interface Bitmap {
  width: number
  height: number
  pixels: readonly (string | null)[]
}
export const SPRITE_HEIGHT = 76
/** The shapes are drawn this many rows lower than their numbers say. */
const ROW_SHIFT = 4
const MAX_COLORS = 15
const DEFAULT_SHADE: [number, number] = [2, 1.3]
const DEFAULT_LIGHT: [number, number] = [1.1, 1.1]

function inShape(shape: Shape, x: number, y: number): boolean {
  const [kind, , a] = shape
  if (kind === 'ellipse') {
    return ((x - a[0]) / a[2]) ** 2 + ((y - a[1]) / a[3]) ** 2 <= 1
  }
  if (kind === 'limb') {
    const [x1, y1, r1, x2, y2, r2] = a
    const dx = x2 - x1
    const dy = y2 - y1
    const along = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)
    const k = Math.max(0, Math.min(1, along))
    return Math.hypot(x - x1 - dx * k, y - y1 - dy * k) <= r1 + (r2 - r1) * k
  }
  let inside = false
  for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) {
    const crosses = a[i + 1] > y !== a[j + 1] > y
    if (
      crosses &&
      x < ((a[j] - a[i]) * (y - a[i + 1])) / (a[j + 1] - a[i + 1]) + a[i]
    ) {
      inside = !inside
    }
  }
  return inside
}

/** Picks shadow (0), base (1) or light (2) for a point in a shape. */
function tone(shape: Shape, x: number, y: number): 0 | 1 | 2 {
  const { shade = DEFAULT_SHADE, light = DEFAULT_LIGHT, flat } =
    shape[3] ?? {}
  if (flat !== undefined) return flat
  if (!inShape(shape, x + shade[0], y + shade[1])) return 0
  return inShape(shape, x - light[0], y - light[1]) ? 1 : 2
}

/** Fills the grid. `owner` holds the index plus 1 of the top shape. */
function fillShapes(shapes: readonly Shape[], width: number) {
  const colors: (string | null)[] = new Array(width * SPRITE_HEIGHT).fill(null)
  const owner = new Int16Array(width * SPRITE_HEIGHT)
  shapes.forEach((shape, n) => {
    for (let y = 0; y < SPRITE_HEIGHT; y++) {
      for (let x = 0; x < width; x++) {
        const px = x + 0.5
        const py = y + 0.5 - ROW_SHIFT
        if (!inShape(shape, px, py)) continue
        colors[y * width + x] = MATERIALS[shape[1]][tone(shape, px, py)]
        owner[y * width + x] = n + 1
      }
    }
  })
  return { colors, owner }
}

/** Draws the outline: outside every shape, and under a later shape. */
function addOutline(
  colors: (string | null)[],
  owner: Int16Array,
  shapes: readonly Shape[],
  width: number,
): (string | null)[] {
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= SPRITE_HEIGHT
      ? 0
      : owner[y * width + x]
  const out = colors.slice()
  for (let y = 0; y < SPRITE_HEIGHT; y++) {
    for (let x = 0; x < width; x++) {
      const k = y * width + x
      const mine = owner[k]
      const near = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)]
      const lined = mine
        ? near.some((q) => q > mine && !shapes[q - 1][3]?.noLine)
        : near.some((q) => q)
      if (lined) out[k] = OUTLINE
    }
  }
  return out
}

function addDots(
  pixels: (string | null)[],
  dots: readonly Dot[],
  width: number,
): void {
  for (const [x, y, w, h, color] of dots) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = (y + ROW_SHIFT + j) * width + x + i
        if (k >= 0 && k < pixels.length) pixels[k] = color
      }
    }
  }
}

const channels = (c: string) =>
  [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))

function distance(a: string, b: string): number {
  const [p, q] = [channels(a), channels(b)]
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
}

/**
 * Joins the closest pair of colors until 15 are left. A color moves to
 * one that is as common or more common. The first smallest score wins.
 * The outline color never moves.
 */
function mergeColors(pixels: (string | null)[]): void {
  for (;;) {
    const count = new Map<string, number>()
    for (const c of pixels) if (c) count.set(c, (count.get(c) ?? 0) + 1)
    if (count.size <= MAX_COLORS) return
    let best = { score: 1e9, from: '', to: '' }
    for (const [a, na] of count) {
      for (const [b, nb] of count) {
        if (a === b || a === OUTLINE || na > nb) continue
        const score = distance(a, b) * Math.sqrt(na)
        if (score < best.score) best = { score, from: a, to: b }
      }
    }
    pixels.forEach((c, i) => {
      if (c === best.from) pixels[i] = best.to
    })
  }
}

export function renderSprite(def: SpriteDef): Bitmap {
  const { colors, owner } = fillShapes(def.shapes, def.width)
  const pixels = addOutline(colors, owner, def.shapes, def.width)
  addDots(pixels, def.dots, def.width)
  mergeColors(pixels)
  return {
    width: def.width,
    height: SPRITE_HEIGHT,
    pixels: pixels.map((c) => c && c.toLowerCase()),
  }
}
