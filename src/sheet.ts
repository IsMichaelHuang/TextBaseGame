import { SCENES, type SceneId } from './art/scenes/index.ts'
import {
  getSprite,
  POSES,
  SPRITES,
  type SpriteId,
} from './art/sprites/index.ts'
import { staging } from './art/staging.ts'
import { newGame } from './story/engine.ts'
import { createMotion } from './ui/motion.ts'
import { createStage } from './ui/stage.ts'
import { sceneCanvas, toCanvas } from './ui/bitmap.ts'

const SCALE = 3
const SCENE_SCALE = 2
const sheet = document.getElementById('sheet')

function show(
  canvas: HTMLCanvasElement,
  label: string,
  scale: number,
  into: Element | null = sheet,
) {
  canvas.style.width = `${canvas.width * scale}px`
  const caption = document.createElement('figcaption')
  caption.textContent = label
  const figure = document.createElement('figure')
  figure.append(canvas, caption)
  into?.append(figure)
}

for (const id of Object.keys(SPRITES) as SpriteId[]) {
  show(toCanvas(getSprite(id)), id, SCALE)
}

// One row for each person: the standing sprite and its poses. The
// frames are all 76 high, so every figure stands on the same line.
for (const id of Object.keys(POSES) as SpriteId[]) {
  const row = document.createElement('div')
  row.className = 'pose-row'
  show(toCanvas(getSprite(id)), `${id} stands`, SCALE, row)
  for (const pose of Object.keys(POSES[id] ?? {})) {
    show(toCanvas(getSprite(id, pose)), `${id} ${pose}`, SCALE, row)
  }
  sheet?.append(row)
}

for (const id of Object.keys(SCENES) as SceneId[]) {
  show(sceneCanvas(SCENES[id]), id, SCENE_SCALE)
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
