// The moving parts of the stage: shake, flash, coins, confetti, bars,
// gray, the cookie pile and the wipe. This file keeps the state and the
// timing. The stage decides where each part goes in the picture.
import type { SceneId } from '../art/scenes/index.ts'
import { canFlash, effectsFor } from '../fx/effects.ts'
import {
  advance, burst, shakeAt, wipeCells, type Particle,
} from '../fx/fx.ts'
import type { Cue, GameState } from '../story/types.ts'
import {
  boxSlot, paintBars, paintBox, paintCoin, paintConfetti, PILE_MAX,
} from './effect-paint.ts'
import type { Motion } from './motion.ts'

const SHAKE_MS = 320
const FLASH_MS = 130
const BARS_MS = 220
const GRAY_STEP_MS = 200
const GRAY_MS = 3 * GRAY_STEP_MS // the fourth step stays
const DROP_MS = 250
const HALF_MS = 260 // the wipe covers, then it opens
const COIN_BURST_MS = 400
const COIN_LIFE_MS = 2000
const CONFETTI_LIFE_MS = 8000
const CORNER = { x: 312, y: 6 }
const CELL_COLOR = '#1b1126'
const W = 320
const H = 180

interface Piece extends Particle {
  kind: 'coins' | 'confetti'
  born: number
  n: number
  fly?: { at: number; ms: number }
}
export interface Wipe {
  phase: 'cover' | 'open'
  progress: number
}
export interface Effects {
  start(cue: Cue, state: GameState, chest: Point, at: number): void
  enter(scene: SceneId, at: number): void
  beginWipe(at: number): void
  wipe(now: number): Wipe | null
  /** The first moment that a new effect may start. */
  readyAt(now: number): number
  stop(): void
  active(now: number): boolean
  shake(now: number): Point
  flashing(now: number): boolean
  paintPile(g: CanvasRenderingContext2D, now: number): void
  paintGray(g: CanvasRenderingContext2D, now: number): void
  paintBars(g: CanvasRenderingContext2D, now: number): void
  paintCells(g: CanvasRenderingContext2D, wipe: Wipe): void
  paintParts(g: CanvasRenderingContext2D, now: number): void
}
interface Point {
  x: number
  y: number
}
/** A start time, the word "still" for the end state, or nothing. */
type Timed = number | 'still' | null

export function createEffects(motion: Motion): Effects {
  let shakeFrom = -Infinity
  let flashFrom = -Infinity
  let lastFlash = -Infinity
  let bars: Timed = null
  let gray: Timed = null
  let boxes = 0
  let drop: { at: number; slot: number } | null = null
  let wipeFrom: number | null = null
  let parts: Piece[] = []
  let last = 0

  function addBurst(kind: 'coins' | 'confetti', at: Point, born: number) {
    if (parts.length === 0) last = born
    const made = burst(kind, at.x, at.y, Math.random)
    parts.push(...made.map((p, n) => ({ ...p, kind, born, n })))
  }

  function update(now: number) {
    const ms = Math.max(0, now - last)
    last = now
    const still: Piece[] = []
    const moving: Piece[] = []
    for (const p of parts) {
      const age = now - p.born
      const life = p.kind === 'coins' ? COIN_LIFE_MS : CONFETTI_LIFE_MS
      if (age >= life) continue
      if (age < 0) still.push(p)
      else if (p.fly) {
        if (now - p.fly.at < p.fly.ms) still.push(p)
      } else if (p.kind === 'coins' && age >= COIN_BURST_MS) {
        // Faster at the end, and each coin has its own time.
        p.fly = { at: now, ms: 300 + ((p.n * 61) % 201) }
        still.push(p)
      } else moving.push(p)
    }
    parts = [...still, ...advance(moving, ms)] as Piece[]
  }

  const wipeEnd = () => (wipeFrom === null ? 0 : wipeFrom + HALF_MS)
  const grayAlpha = (now: number) =>
    gray === 'still' || gray === null
      ? 1
      : Math.min(1, (Math.floor((now - gray) / GRAY_STEP_MS) + 1) / 4)

  return {
    start(cue, state, chest, at) {
      const e = effectsFor(cue, motion.on)
      if (e.shake) shakeFrom = at + (cue === 'jail' ? BARS_MS : 0)
      if (e.flash && canFlash(at, lastFlash)) flashFrom = lastFlash = at
      if (e.burst) addBurst(e.burst, chest, at)
      if (e.overlay === 'bars') bars = motion.on ? at : 'still'
      if (e.overlay === 'gray') gray = motion.on ? at : 'still'
      if (e.pile) {
        const n = Math.min(PILE_MAX, state.cart.boxes)
        if (motion.on && n > boxes) drop = { at, slot: n - 1 }
        boxes = n
      }
    },
    enter(scene, at) {
      shakeFrom = flashFrom = -Infinity
      bars = scene === 'jail' ? 'still' : null
      gray = null
      boxes = 0
      drop = null
      // The confetti of the restaurant goes on. The party adds more.
      if (scene === 'hired' && motion.on) {
        addBurst('confetti', { x: W / 2, y: -4 }, at)
      }
    },
    beginWipe: (at) => void (wipeFrom = at),
    wipe(now) {
      if (wipeFrom === null) return null
      const t = (now - wipeFrom) / HALF_MS
      if (t >= 2) {
        wipeFrom = null
        return null
      }
      return t < 1
        ? { phase: 'cover', progress: t }
        : { phase: 'open', progress: t - 1 }
    },
    readyAt: (now) => Math.max(now, wipeEnd()),
    stop() {
      shakeFrom = flashFrom = -Infinity
      parts = []
      wipeFrom = null
      drop = null
      if (bars !== null) bars = 'still'
      if (gray !== null) gray = 'still'
    },
    active(now) {
      return (
        now < shakeFrom + SHAKE_MS ||
        now < flashFrom + FLASH_MS ||
        parts.length > 0 ||
        (wipeFrom !== null && now < wipeFrom + 2 * HALF_MS) ||
        (typeof bars === 'number' && now < bars + BARS_MS) ||
        (typeof gray === 'number' && now < gray + GRAY_MS) ||
        (drop !== null && now < drop.at + DROP_MS)
      )
    },
    shake: (now) => shakeAt(now - shakeFrom),
    flashing: (now) => now >= flashFrom && now < flashFrom + FLASH_MS,
    paintPile(g, now) {
      for (let k = 0; k < boxes; k++) {
        const slot = boxSlot(k)
        let y = slot.y
        if (drop && drop.slot === k && now < drop.at + DROP_MS) {
          // A fall with one small bounce at the end.
          const t = Math.max(0, now - drop.at) / DROP_MS
          y = t < 0.76
            ? -10 + (slot.y + 10) * (t / 0.76) ** 2
            : slot.y - 3 * Math.sin(((t - 0.76) / 0.24) * Math.PI)
        }
        paintBox(g, slot.x, Math.round(y), k)
      }
    },
    paintGray(g, now) {
      if (gray === null) return
      g.save()
      // Saturation of a gray layer keeps only the light of the picture.
      g.globalCompositeOperation = 'saturation'
      g.globalAlpha = grayAlpha(now)
      g.fillStyle = '#808080'
      g.fillRect(0, 0, W, H)
      g.restore()
    },
    paintBars(g, now) {
      if (bars === null) return
      const t = bars === 'still'
        ? 1
        : Math.max(0, Math.min(1, (now - bars) / BARS_MS))
      paintBars(g, Math.round(-H * (1 - t * t)))
    },
    paintCells(g, wipe) {
      const all = wipeCells(1)
      const shown = wipe.phase === 'cover'
        ? wipeCells(wipe.progress)
        : all.slice(wipeCells(wipe.progress).length)
      g.fillStyle = CELL_COLOR
      for (const [c, r] of shown) g.fillRect(c * 20, r * 20, 20, 20)
    },
    paintParts(g, now) {
      update(now)
      for (const p of parts) {
        if (now < p.born) continue
        if (p.kind === 'confetti') {
          paintConfetti(g, p.x, p.y, p.n % 2 === 1, p.color)
          continue
        }
        let { x, y } = p
        if (p.fly) {
          const e = ((now - p.fly.at) / p.fly.ms) ** 2
          x += (CORNER.x - x) * e
          y += (CORNER.y - y) * e
        }
        paintCoin(g, x, y, Math.floor((now - p.born) / 90) + p.n, p.color)
      }
    },
  }
}
