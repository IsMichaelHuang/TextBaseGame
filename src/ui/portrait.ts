import { SPRITE_HEIGHT, type Bitmap } from '../art/render.ts'
import { getSprite, type SpriteId } from '../art/sprites/index.ts'
import { toCanvas } from './bitmap.ts'

export const PORTRAIT_SIZE = 28

/**
 * Where the 28 by 28 window of each head starts in the standing sprite:
 * [column, row]. A row can be below 0 when the hat touches the top. The
 * window leaves one empty row above the hat or the hair.
 */
export const HEAD_AT: Record<SpriteId, [number, number]> = {
  'look-1': [11, 2],
  'look-2': [10, 3],
  'look-3': [10, -1],
  'look-4': [8, 2],
  'look-5': [10, 1],
  'look-6': [10, 4],
  taxcula: [16, 4],
  techlead: [11, 1],
  officer: [12, 1],
  demi: [11, 1],
  'scout-leader': [10, 19],
  scout: [10, 19],
  sarah: [10, 19],
  manager: [13, 3],
}

/** The head of a standing sprite, as pixels. The rest is cut off. */
export function portraitBitmap(id: SpriteId): Bitmap {
  const sprite = getSprite(id)
  const [x0, y0] = HEAD_AT[id]
  const pixels: (string | null)[] = []
  for (let y = 0; y < PORTRAIT_SIZE; y++) {
    for (let x = 0; x < PORTRAIT_SIZE; x++) {
      const sx = x0 + x
      const sy = y0 + y
      const inside =
        sx >= 0 && sx < sprite.width && sy >= 0 && sy < SPRITE_HEIGHT
      pixels.push(inside ? sprite.pixels[sy * sprite.width + sx] : null)
    }
  }
  return { width: PORTRAIT_SIZE, height: PORTRAIT_SIZE, pixels }
}

const cache = new Map<SpriteId, HTMLCanvasElement>()

/** A canvas of 28 by 28 pixels with the head of a person. */
export function portrait(id: SpriteId): HTMLCanvasElement {
  let canvas = cache.get(id)
  if (!canvas) {
    canvas = toCanvas(portraitBitmap(id))
    cache.set(id, canvas)
  }
  return canvas
}
