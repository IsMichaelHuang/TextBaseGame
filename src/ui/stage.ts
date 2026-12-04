import { SCENES, type SceneId } from '../art/scenes/index.ts'
import { getSprite } from '../art/sprites/index.ts'
import type { Actor, View } from '../art/staging.ts'
import type { Cue, GameState, Poses } from '../story/types.ts'
import { sceneCanvas, toCanvas } from './bitmap.ts'
import type { Motion } from './motion.ts'
import { createEffects } from './stage-effects.ts'

export interface Stage {
  show(view: View): void
  setPoses(poses: Poses): void
  cue(cue: Cue, state: GameState): void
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
  const fx = createEffects(motion)
  const scenes = new Map<SceneId, HTMLCanvasElement>()
  const sprites = new Map<string, HTMLCanvasElement>()
  const whites = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>()
  let still: { canvas: HTMLCanvasElement; g: CanvasRenderingContext2D } | null =
    null
  let view: View | null = null
  let poses: Poses = {}
  let step = 0
  let looping = false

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

  const poseOf = (actor: Actor) =>
    actor.who === 'player'
      ? poses.player
      : actor.who === 'other'
        ? poses.other
        : undefined

  function sprite(actor: Actor, posed = true) {
    const pose = posed ? poseOf(actor) : undefined
    const key = `${actor.sprite}|${pose ?? ''}`
    let cached = sprites.get(key)
    if (!cached) {
      cached = toCanvas(getSprite(actor.sprite, pose))
      sprites.set(key, cached)
    }
    return cached
  }

  /** The flash: the same shape in plain white. */
  function white(s: HTMLCanvasElement) {
    let cached = whites.get(s)
    if (!cached) {
      cached = document.createElement('canvas')
      cached.width = s.width
      cached.height = s.height
      const w = cached.getContext('2d')
      if (w) {
        w.drawImage(s, 0, 0)
        w.globalCompositeOperation = 'source-in'
        w.fillStyle = '#fff'
        w.fillRect(0, 0, s.width, s.height)
      }
      whites.set(s, cached)
    }
    return cached
  }

  function people(c: CanvasRenderingContext2D, now: number) {
    if (!view) return
    // A pose can be wider. The standing width keeps the body in place.
    const place = (actor: Actor) => {
      const w = sprite(actor, false).width
      c.save()
      c.translate(actor.flip ? actor.x + w : actor.x, FEET_ROW)
      if (actor.flip) c.scale(-1, 1)
      return w
    }
    // Every shadow first, so that a shadow never covers a foot.
    for (const actor of view.actors) {
      const w = place(actor)
      c.fillStyle = 'rgba(40,16,56,.45)'
      c.fillRect(10, 71, w - 18, 4)
      c.restore()
    }
    const breath = step % 2
    const flash = fx.flashing(now)
    for (const actor of view.actors) {
      let s = sprite(actor)
      if (flash && actor.who === 'other') s = white(s)
      place(actor)
      if (poseOf(actor)) {
        // A raised leg would tear at the split, so a pose holds still.
        c.drawImage(s, 0, 0)
      } else {
        // The player breathes in the opposite step. Motion off means 0.
        const dy = !motion.on ? 0 : actor.who === 'player' ? 1 - breath : breath
        const legs = s.height - LEG_START
        c.drawImage(s, 0, LEG_START, s.width, legs, 0, LEG_START, s.width,
          legs)
        c.drawImage(s, 0, 0, s.width, BODY_ROWS, 0, dy, s.width, BODY_ROWS)
      }
      c.restore()
    }
  }

  /** The scene, the pile and the people, with the gray and the bars. */
  function world(c: CanvasRenderingContext2D, now: number, shaking: boolean) {
    if (!view) return
    const { x, y } = shaking ? fx.shake(now) : { x: 0, y: 0 }
    // The scene stands still below, so that no empty edge shows.
    if (x || y) c.drawImage(scene(view.scene), 0, 0)
    c.save()
    c.translate(x, y)
    c.drawImage(scene(view.scene), 0, 0)
    fx.paintPile(c, now)
    people(c, now)
    c.restore()
    fx.paintGray(c, now)
    c.save()
    c.translate(x, y)
    fx.paintBars(c, now)
    c.restore()
  }

  function draw() {
    if (!g || !view) return
    const now = performance.now()
    const wipe = fx.wipe(now)
    if (wipe?.phase === 'cover' && still) g.drawImage(still.canvas, 0, 0)
    else world(g, now, true)
    if (wipe) fx.paintCells(g, wipe)
    fx.paintParts(g, now)
  }

  /** The animation frames run only while an effect runs. */
  function kick() {
    if (looping || document.hidden || !view) return
    if (!fx.active(performance.now())) return
    looping = true
    requestAnimationFrame(() => {
      looping = false
      if (document.hidden) return
      draw()
      kick()
    })
  }
  function refresh() {
    draw()
    kick()
  }

  motion.onChange((on) => {
    if (!on) fx.stop()
    draw()
  })
  document.addEventListener('visibilitychange', kick)
  setInterval(() => {
    if (!motion.on || document.hidden || !view) return
    step++
    draw()
  }, IDLE_MS)

  /** Keeps the old picture, so that the wipe can cover it. */
  function freeze(now: number) {
    if (!still) {
      const c = document.createElement('canvas')
      c.width = 320
      c.height = 180
      const cg = c.getContext('2d')
      still = cg ? { canvas: c, g: cg } : null
    }
    if (still) world(still.g, now, false)
  }

  return {
    show(next) {
      const now = performance.now()
      const changed = view !== null && view.scene !== next.scene
      // A wipe that runs already goes on with the newest view.
      if (changed && motion.on && !fx.wipe(now)) {
        freeze(now)
        fx.beginWipe(now)
      }
      if (!view || changed) fx.enter(next.scene, now)
      view = next
      poses = {}
      refresh()
    },
    setPoses(next) {
      poses = next
      refresh()
    },
    cue(cue, state) {
      if (!view) return
      const other = view.actors.find((a) => a.who === 'other')
      const chest = other
        ? { x: other.x + sprite(other, false).width / 2, y: FEET_ROW + 30 }
        : { x: 160, y: 116 }
      fx.start(cue, state, chest, fx.readyAt(performance.now()))
      refresh()
    },
  }
}
