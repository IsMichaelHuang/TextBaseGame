import type { Bitmap } from '../art/render.ts'

/** Paints a bitmap on a canvas. The canvas stays empty without a 2D context. */
export function toCanvas(bitmap: Bitmap): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const g = canvas.getContext('2d')
  if (!g) return canvas
  bitmap.pixels.forEach((color, k) => {
    if (!color) return
    g.fillStyle = color
    g.fillRect(k % bitmap.width, Math.floor(k / bitmap.width), 1, 1)
  })
  return canvas
}
