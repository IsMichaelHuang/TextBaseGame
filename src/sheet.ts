import { getSprite, SPRITES, type SpriteId } from './art/sprites/index.ts'
import { toCanvas } from './ui/bitmap.ts'

const SCALE = 3
const sheet = document.getElementById('sheet')

for (const id of Object.keys(SPRITES) as SpriteId[]) {
  const canvas = toCanvas(getSprite(id))
  canvas.style.width = `${canvas.width * SCALE}px`
  const caption = document.createElement('figcaption')
  caption.textContent = id
  const figure = document.createElement('figure')
  figure.append(canvas, caption)
  sheet?.append(figure)
}
