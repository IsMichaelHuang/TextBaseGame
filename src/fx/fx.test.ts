import { describe, expect, it } from 'vitest'
import { advance, burst, shakeAt, wipeCells } from './fx'
import type { Particle } from './fx'

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const life = (kind: 'coins' | 'confetti', random: () => number,
  y = kind === 'coins' ? 150 : 0) => {
  let parts = burst(kind, 160, y, random)
  let t = 0
  while (parts.length > 0 && t < 60000) {
    parts = advance(parts, 16)
    t += 16
  }
  return t
}

describe('shakeAt', () => {
  it('stays in whole pixels and inside the limits', () => {
    for (let ms = 0; ms < 320; ms += 8) {
      const s = shakeAt(ms)
      expect(Number.isInteger(s.x) && Number.isInteger(s.y)).toBe(true)
      expect(Math.abs(s.x)).toBeLessThanOrEqual(4)
      expect(Math.abs(s.y)).toBeLessThanOrEqual(3)
    }
  })
  it('moves at the start and is the same for the same time', () => {
    const moved = [0, 8, 16, 24].some((ms) => shakeAt(ms).x !== 0)
    expect(moved).toBe(true)
    expect(shakeAt(100)).toEqual(shakeAt(100))
  })
  it('gets weaker over time', () => {
    const peak = (from: number, to: number) => {
      let m = 0
      for (let ms = from; ms <= to; ms++) {
        const s = shakeAt(ms)
        m = Math.max(m, Math.abs(s.x), Math.abs(s.y))
      }
      return m
    }
    expect(peak(0, 100)).toBeGreaterThan(peak(220, 319))
  })
  it('is 0 before 0 and from 320 ms on', () => {
    for (const ms of [-5, 320, 321, 5000]) {
      expect(shakeAt(ms)).toEqual({ x: 0, y: 0 })
    }
  })
})

describe('burst', () => {
  it('makes 14 coins in two colors that fly up', () => {
    const p = burst('coins', 160, 150, seeded(1))
    expect(p).toHaveLength(14)
    expect(new Set(p.map((c) => c.color)).size).toBe(2)
    expect(p.every((c) => c.vy < 0)).toBe(true)
    expect(p.some((c) => c.vx < 0) && p.some((c) => c.vx > 0)).toBe(true)
  })
  it('makes 60 confetti pieces in five or more colors', () => {
    const p = burst('confetti', 160, 0, seeded(2))
    expect(p).toHaveLength(60)
    expect(new Set(p.map((c) => c.color)).size).toBeGreaterThanOrEqual(5)
    expect(p.every((c) => c.y === 0 && c.vy > 0)).toBe(true)
    expect(Math.min(...p.map((c) => c.x))).toBeLessThan(40)
    expect(Math.max(...p.map((c) => c.x))).toBeGreaterThan(280)
  })
  it('works with random values 0 and 0.999', () => {
    for (const kind of ['coins', 'confetti'] as const) {
      for (const v of [0, 0.999]) {
        const p = burst(kind, 160, 100, () => v)
        expect(p.length).toBeGreaterThan(0)
        expect(p.every((c) => Number.isFinite(c.x + c.y + c.vx + c.vy)))
          .toBe(true)
        expect(life(kind, () => v)).toBeLessThan(12000)
      }
    }
  })
})

describe('advance', () => {
  const one: Particle = { x: 10, y: 10, vx: 20, vy: -30, color: '#fff',
    gravity: 400 }
  it('does not change the old particles', () => {
    const copy = { ...one }
    const out = advance([one], 16)
    expect(one).toEqual(copy)
    expect(out[0]).not.toBe(one)
    expect(out[0].vy).toBeGreaterThan(one.vy)
  })
  it('uses at most 50 ms', () => {
    expect(advance([one], 10000)).toEqual(advance([one], 50))
  })
  it('removes particles below row 180 and far to the sides', () => {
    expect(advance([{ ...one, y: 181, vy: 0 }], 16)).toEqual([])
    expect(advance([{ ...one, x: -200, vx: 0 }], 16)).toEqual([])
    expect(advance([{ ...one, x: 600, vx: 0 }], 16)).toEqual([])
  })
  it('makes coins fall faster than confetti', () => {
    const coin = burst('coins', 160, 100, () => 0.5)[0]
    const bit = burst('confetti', 160, 0, () => 0.5)[0]
    expect(coin.gravity).toBeGreaterThan(bit.gravity)
  })
  it('clears all coins in 5 s and all confetti in 12 s', () => {
    for (let s = 1; s <= 20; s++) {
      expect(life('coins', seeded(s))).toBeLessThanOrEqual(5000)
      expect(life('confetti', seeded(s))).toBeLessThanOrEqual(12000)
    }
    for (const v of [0, 0.999]) {
      expect(life('coins', () => v, 20)).toBeLessThanOrEqual(5000)
      expect(life('coins', () => v)).toBeLessThanOrEqual(5000)
      expect(life('confetti', () => v)).toBeLessThanOrEqual(12000)
    }
  })
})

describe('wipeCells', () => {
  it('has no cell at 0 and all 144 cells at 1', () => {
    expect(wipeCells(0)).toEqual([])
    const all = wipeCells(1)
    expect(all).toHaveLength(144)
    expect(new Set(all.map(([c, r]) => `${c},${r}`)).size).toBe(144)
    expect(all.every(([c, r]) => c >= 0 && c < 16 && r >= 0 && r < 9))
      .toBe(true)
  })
  it('never loses a cell as progress grows', () => {
    let prev: string[] = []
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const now = wipeCells(p).map(([c, r]) => `${c},${r}`)
      expect(now.length).toBeGreaterThanOrEqual(prev.length)
      for (const k of prev) expect(now).toContain(k)
      prev = now
    }
  })
  it('grows from a corner, not line by line', () => {
    const half = wipeCells(0.5)
    expect(new Set(half.map(([, r]) => r)).size).toBeGreaterThan(1)
    expect(new Set(half.map(([c]) => c)).size).toBeGreaterThan(1)
    const early = wipeCells(0.1)
    expect(early.some(([c, r]) => c === 0 && r === 0)).toBe(true)
    expect(early.some(([, r]) => r > 0)).toBe(true)
    expect(early.filter(([, r]) => r === 0).length).toBeLessThan(16)
  })
  it('treats values outside 0 and 1 like 0 and 1', () => {
    expect(wipeCells(-3)).toEqual([])
    expect(wipeCells(7)).toEqual(wipeCells(1))
  })
})
