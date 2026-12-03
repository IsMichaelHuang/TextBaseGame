// Pure effect math. The stage draws it. No browser code and no timers.
// Units: x and y are canvas pixels. vx and vy are pixels per second.
// gravity is pixels per second squared. The ms of advance is milliseconds.
export interface Particle {
  x: number; y: number; vx: number; vy: number; color: string
  gravity: number
}
const W = 320
const H = 180
const COINS = ['#e0a83c', '#ffe07a']
const CONFETTI = ['#c9283c', '#5278c4', '#62b060', '#e0a83c', '#b84478',
  '#5cc4c0']

// Whole pixels. The push shrinks to 0 at 320 ms.
export function shakeAt(ms: number): { x: number; y: number } {
  if (ms < 0 || ms >= 320) return { x: 0, y: 0 }
  const fade = 1 - ms / 320
  // "+ 0" turns -0 into 0
  return {
    x: Math.round(4 * fade * Math.sin(ms / 9)) + 0,
    y: Math.round(3 * fade * Math.cos(ms / 7)) + 0,
  }
}

export function burst(kind: 'coins' | 'confetti', x: number, y: number,
  random: () => number): Particle[] {
  const pick = (list: string[]) => list[Math.floor(random() * list.length)]
  if (kind === 'coins') {
    return Array.from({ length: 14 }, () => ({
      x, y, vx: (random() - 0.5) * 120, vy: -(120 + random() * 80),
      color: pick(COINS), gravity: 400,
    }))
  }
  return Array.from({ length: 60 }, () => ({
    x: x + (random() - 0.5) * W, y, vx: (random() - 0.5) * 20,
    vy: 15 + random() * 15, color: pick(CONFETTI), gravity: 25,
  }))
}

// A step is at most 50 ms, so a hidden tab cannot make a jump.
// On a very slow device the particles live longer than the limits,
// because each step is cut to 50 ms. The caller must stop a burst by
// the real time.
export function advance(parts: Particle[], ms: number): Particle[] {
  const dt = Math.min(Math.max(ms, 0), 50) / 1000
  return parts
    .map((p) => {
      const vy = p.vy + p.gravity * dt
      return { ...p, x: p.x + p.vx * dt, y: p.y + vy * dt, vy }
    })
    .filter((p) => p.y <= H && p.x >= -40 && p.x <= W + 40)
}

const CELLS: [number, number][] = Array.from({ length: 144 },
  (_, i): [number, number] => [i % 16, Math.floor(i / 16)])
  .sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[0] - b[0])

// 20 by 20 pixel cells, as [column, row]. The wipe grows from a corner.
export function wipeCells(progress: number): [number, number][] {
  const p = Math.min(Math.max(progress, 0), 1)
  return CELLS.slice(0, Math.round(p * CELLS.length))
}
