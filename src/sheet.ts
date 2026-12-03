import { SCENES, type SceneId } from './art/scenes/index.ts'
import { getSprite, SPRITES, type SpriteId } from './art/sprites/index.ts'
import { staging } from './art/staging.ts'
import { newGame } from './story/engine.ts'
import { createMotion } from './ui/motion.ts'
import { createStage } from './ui/stage.ts'
import { toCanvas } from './ui/bitmap.ts'

const SCALE = 3
const SCENE_SCALE = 2
const sheet = document.getElementById('sheet')

function show(canvas: HTMLCanvasElement, label: string, scale: number) {
  canvas.style.width = `${canvas.width * scale}px`
  const caption = document.createElement('figcaption')
  caption.textContent = label
  const figure = document.createElement('figure')
  figure.append(canvas, caption)
  sheet?.append(figure)
}

for (const id of Object.keys(SPRITES) as SpriteId[]) {
  show(toCanvas(getSprite(id)), id, SCALE)
}

for (const id of Object.keys(SCENES) as SceneId[]) {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 180
  const g = canvas.getContext('2d')
  SCENES[id]({
    rect(x, y, w, h, color) {
      if (!g) return
      g.fillStyle = color
      g.fillRect(x, y, w, h)
    },
  })
  show(canvas, id, SCENE_SCALE)
}

// Count Taxcula and Look 1 on the street, as the game shows them.
const stageCanvas = document.createElement('canvas')
const state = newGame({
  name: 'Sheet',
  gender: 'other',
  ethnicity: 'none',
  likable: true,
  look: 1,
})
createStage(stageCanvas, createMotion()).show(
  staging({ ...state, room: 'taxcula' }),
)
show(stageCanvas, 'stage: tax-alley with Count Taxcula and Look 1', SCENE_SCALE)
