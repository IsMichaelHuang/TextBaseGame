import { SCENES, type SceneId } from '../art/scenes/index.ts'
import { getSprite } from '../art/sprites/index.ts'
import type { Actor, View } from '../art/staging.ts'
import type { Poses } from '../story/types.ts'
import { toCanvas } from './bitmap.ts'
import type { Motion } from './motion.ts'

export interface Stage {
  show(view: View): void
  setPoses(poses: Poses): void
}

const WIDTH = 320
const HEIGHT = 180
const FEET_ROW = 86
const IDLE_MS = 520
/** The top rows move when the person breathes. The legs stay. */
const BODY_ROWS = 47
const LEG_START = 46

export function createStage(
  canvas: HTMLCanvasElement,
  motion: Motion,
): Stage {
  canvas.width = WIDTH
  canvas.height = HEIGHT
  canvas.setAttribute('aria-hidden', 'true')
  const g = canvas.getContext('2d')
  if (g) g.imageSmoothingEnabled = false
  const scenes = new Map<SceneId, HTMLCanvasElement>()
  const sprites = new Map<string, HTMLCanvasElement>()
  let view: View | null = null
  let poses: Poses = {}
  let step = 0

  function scene(id: SceneId) {
    let cached = scenes.get(id)
    if (!cached) {
      const start = performance.now()
      cached = document.createElement('canvas')
      cached.width = WIDTH
      cached.height = HEIGHT
      const sg = cached.getContext('2d')
      SCENES[id]({
        rect(x, y, w, h, color) {
          if (!sg) return
          sg.fillStyle = color
          sg.fillRect(x, y, w, h)
        },
      })
      performance.measure(`scene:${id}`, { start, end: performance.now() })
      scenes.set(id, cached)
    }
    return cached
  }

  function sprite(actor: Actor) {
    const pose = actor.who === 'player' ? poses.player : poses.other
    const key = `${actor.sprite}|${pose ?? ''}`
    let cached = sprites.get(key)
    if (!cached) {
      cached = toCanvas(getSprite(actor.sprite, pose))
      sprites.set(key, cached)
    }
    return cached
  }

  function draw() {
    if (!g || !view) return
    g.drawImage(scene(view.scene), 0, 0)
    const breath = motion.on ? step % 2 : 0
    for (const actor of view.actors) {
      const s = sprite(actor)
      const dy = actor.who === 'player' ? 1 - breath : breath
      g.save()
      g.translate(actor.flip ? actor.x + s.width : actor.x, FEET_ROW)
      if (actor.flip) g.scale(-1, 1)
      g.fillStyle = 'rgba(40,16,56,.45)'
      g.fillRect(10, 71, s.width - 18, 4)
      const legs = s.height - LEG_START
      g.drawImage(s, 0, LEG_START, s.width, legs, 0, LEG_START, s.width, legs)
      g.drawImage(s, 0, 0, s.width, BODY_ROWS, 0, dy, s.width, BODY_ROWS)
      g.restore()
    }
  }

  setInterval(() => {
    if (!motion.on || document.hidden || !view) return
    step++
    draw()
  }, IDLE_MS)

  return {
    show(next) {
      view = next
      poses = {}
      draw()
    },
    setPoses(next) {
      poses = next
      draw()
    },
  }
}
