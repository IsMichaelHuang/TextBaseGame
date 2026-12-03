import { GLYPHS } from './glyphs.ts'
import { SCENES, type SceneId } from './index.ts'

const W = 320
const H = 180

function paintAll(id: SceneId) {
  const seen = new Uint8Array(W * H)
  const bad: string[] = []
  SCENES[id]({
    rect(x, y, w, h, color) {
      if (![x, y, w, h].every(Number.isInteger)) bad.push(`${x},${y},${w},${h}`)
      if (!/^#[0-9a-f]{6}$/.test(color)) bad.push(color)
      for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
        for (let i = Math.max(0, x); i < Math.min(W, x + w); i++)
          seen[j * W + i] = 1
    },
  })
  return { covered: seen.reduce((a, b) => a + b, 0), bad }
}

describe('scenes', () => {
  it('tax-alley covers all 320 by 180 pixels', () => {
    expect(paintAll('tax-alley').covered).toBe(W * H)
  })
  it('only gives whole numbers and six-digit colors', () => {
    expect(paintAll('tax-alley').bad).toEqual([])
  })
  it('has a painter for every scene', () => {
    expect(Object.keys(SCENES)).toHaveLength(11)
  })
})

describe('glyphs', () => {
  it('has A to Z, 0 to 9 and a space, 3 by 5 each', () => {
    const keys = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 "]
    for (const k of keys) expect(GLYPHS[k]).toMatch(/^[01]{15}$/)
  })
  it('keeps the glyphs of the sheet', () => {
    expect(GLYPHS.H).toBe('101101111101101')
    expect(GLYPHS.X).toBe('101101010101101')
  })
})
