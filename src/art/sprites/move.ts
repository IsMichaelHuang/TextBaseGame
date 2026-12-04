import type { MaterialId } from '../materials.ts'
import type { Dot, Shape, ShapeOptions } from '../render.ts'

/** Some shapes and some dots that move as one group. */
export interface Part {
  shapes: readonly Shape[]
  dots: readonly Dot[]
}
type Point = (x: number, y: number) => [number, number]

export const part = (shapes: readonly Shape[], dots: readonly Dot[] = []) =>
  ({ shapes, dots }) as Part

/** Joins parts. The first part is drawn first. */
export const join = (...parts: Part[]): Part =>
  part(
    parts.flatMap((p) => p.shapes),
    parts.flatMap((p) => p.dots),
  )

/** The numbers of a shape that are points, as index pairs. */
function pairs(shape: Shape): number[] {
  const [kind, , a] = shape
  if (kind === 'ellipse') return [0]
  if (kind === 'limb') return [0, 3]
  return a.map((_, i) => i).filter((i) => i % 2 === 0)
}

function mapShape(shape: Shape, to: Point): Shape {
  const [kind, material, a, options] = shape
  const numbers = [...a]
  for (const i of pairs(shape)) {
    ;[numbers[i], numbers[i + 1]] = to(a[i], a[i + 1])
  }
  return options
    ? [kind, material, numbers, options]
    : [kind, material, numbers]
}

/** Moves every point. A dot becomes single pixels, so a slant stays whole. */
export function warp(p: Part, to: Point): Part {
  const dots: Dot[] = []
  for (const [x, y, w, h, color] of p.dots) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const [nx, ny] = to(x + i, y + j)
        dots.push([Math.round(nx), Math.round(ny), 1, 1, color])
      }
    }
  }
  return part(p.shapes.map((s) => mapShape(s, to)), dots)
}

/** Moves a group by whole rows and columns. Dots keep their size. */
export function shift(p: Part, dx: number, dy: number): Part {
  return part(
    p.shapes.map((s) => mapShape(s, (x, y) => [x + dx, y + dy])),
    p.dots.map(([x, y, w, h, c]) => [x + dx, y + dy, w, h, c] as Dot),
  )
}

/**
 * Leans a group. A point above `pivot` moves by `k` columns for each row,
 * and a point on the pivot stays. A positive `k` leans to the right.
 */
export const lean = (p: Part, pivot: number, k: number): Part =>
  warp(p, (x, y) => [x + k * (pivot - y), y])

/** Turns a group by `degrees` around a point. */
export function turn(p: Part, cx: number, cy: number, degrees: number) {
  const c = Math.cos((degrees * Math.PI) / 180)
  const s = Math.sin((degrees * Math.PI) / 180)
  return warp(p, (x, y) => [
    cx + (x - cx) * c - (y - cy) * s,
    cy + (x - cx) * s + (y - cy) * c,
  ])
}

/** A round end of a limb: (x, y, radius). */
export type Pt = readonly [x: number, y: number, r: number]

export const limb = (
  m: MaterialId,
  a: Pt,
  b: Pt,
  options?: ShapeOptions,
): Shape =>
  options
    ? ['limb', m, [...a, ...b], options]
    : ['limb', m, [...a, ...b]]

/** A hand as a small ellipse. */
export const hand = (m: MaterialId, x: number, y: number, r = 2.8): Shape => [
  'ellipse',
  m,
  [x, y, r, r + 0.1],
]

/** Leans and squashes a group, to bend a body forward. */
export const bend = (p: Part, pivot: number, k: number, squash: number) =>
  warp(p, (x, y) => [x + k * (pivot - y), pivot - (pivot - y) * squash])

/** Moves a head as one group when the body leans around `pivot`. */
export const along = (p: Part, pivot: number, k: number, dy = 0) =>
  shift(p, Math.round(k * (pivot - 12)), dy)
