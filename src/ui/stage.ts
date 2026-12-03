import { SCENES, type SceneId } from '../art/scenes/index.ts'
import { getSprite } from '../art/sprites/index.ts'
import type { Actor, View } from '../art/staging.ts'
import type { Poses } from '../story/types.ts'
import { sceneCanvas, toCanvas } from './bitmap.ts'
import type { Motion } from './motion.ts'

export interface Stage {
  show(view: View): void
  setPoses(poses: Poses): void
}

const FEET_ROW = 86
const IDLE_MS = 520
/** The top rows move when the person breathes. The legs stay. */
const BODY_ROWS = 47
const LEG_START = 46

export function createStage(
  canvas: HTMLCanvasElement,
  motion: Motion,
): Stage {
  canvas.width = 320
  canvas.height = 180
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
      cached = sceneCanvas(SCENES[id])
      performance.measure(`scene:${id}`, { start, end: performance.now() })
      scenes.set(id, cached)
    }
    return cached
  }

  function sprite(actor: Actor) {
    const pose =
      actor.who === 'player'
        ? poses.player
        : actor.who === 'other'
          ? poses.other
          : undefined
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
    const breath = step % 2
    // Every shadow first, so that a shadow never covers a foot.
    const place = (actor: Actor, s: HTMLCanvasElement) => {
      g.save()
      g.translate(actor.flip ? actor.x + s.width : actor.x, FEET_ROW)
      if (actor.flip) g.scale(-1, 1)
    }
    for (const actor of view.actors) {
      const s = sprite(actor)
      place(actor, s)
      g.fillStyle = 'rgba(40,16,56,.45)'
      g.fillRect(10, 71, s.width - 18, 4)
      g.restore()
    }
    for (const actor of view.actors) {
      const s = sprite(actor)
      // The player breathes in the opposite step. Motion off means 0.
      const dy = !motion.on ? 0 : actor.who === 'player' ? 1 - breath : breath
      place(actor, s)
      const legs = s.height - LEG_START
      g.drawImage(s, 0, LEG_START, s.width, legs, 0, LEG_START, s.width, legs)
      g.drawImage(s, 0, 0, s.width, BODY_ROWS, 0, dy, s.width, BODY_ROWS)
      g.restore()
    }
  }

  motion.onChange(draw)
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
