import type { Bitmap } from '../art/render.ts'
import type { Scene } from '../art/scenes/index.ts'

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

/** Paints a scene on a 320 by 180 canvas. It stays empty without 2D. */
export function sceneCanvas(scene: Scene): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 180
  const g = canvas.getContext('2d')
  if (!g) return canvas
  scene({
    rect(x, y, w, h, color) {
      g.fillStyle = color
      g.fillRect(x, y, w, h)
    },
  })
  return canvas
}
