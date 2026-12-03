import { approvedStreet } from '../../test/approved-sheet.ts'
import { BIG, bigDots, GLYPHS, text } from './glyphs.ts'
import { SCENES, type SceneId } from './index.ts'

const W = 320
const H = 180

/** Every pixel that a scene paints, in order, as one color per pixel. */
function pixels(id: SceneId) {
  const grid = new Array<string>(W * H).fill('')
  SCENES[id]({
    rect(x, y, w, h, color) {
      for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
        for (let i = Math.max(0, x); i < Math.min(W, x + w); i++)
          grid[j * W + i] = color
    },
  })
  return grid
}

/** Where two pictures first differ, with both colors. Or "same". */
function firstDiff(a: string[], b: string[]) {
  const k = a.findIndex((color, i) => color !== b[i])
  if (k < 0) return 'same'
  return `x=${k % W} y=${Math.floor(k / W)}: "${a[k]}" and "${b[k]}"`
}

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
  it('keeps tax-alley the same as the approved sheet', () => {
    expect(firstDiff(pixels('tax-alley'), approvedStreet())).toBe('same')
  })
  it('gives each outdoor scene its own painter', () => {
    const ids: SceneId[] = [
      'title', 'crossroads', 'tax-alley', 'trash-alley',
      'police-street', 'downtown',
    ]
    expect(new Set(ids.map((id) => SCENES[id])).size).toBe(ids.length)
  })
  it('paints different pixels in each outdoor scene', () => {
    const ids: SceneId[] = [
      'title', 'crossroads', 'tax-alley', 'trash-alley',
      'police-street', 'downtown',
    ]
    const all = ids.map((id) => pixels(id))
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        expect(firstDiff(all[i], all[j]), `${ids[i]} and ${ids[j]}`).not
          .toBe('same')
  })
  const outdoor = [
    'title', 'crossroads', 'trash-alley', 'police-street', 'downtown',
  ] as SceneId[]
  it.each(outdoor)(
    '%s covers all 320 by 180 pixels',
    (id) => {
      const { covered, bad } = paintAll(id)
      expect(covered).toBe(W * H)
      expect(bad).toEqual([])
    },
  )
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

describe('big glyphs', () => {
  const keys = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"]
  it('has every letter and digit, 35 dots of 0 and 1 each', () => {
    for (const k of keys) expect(BIG[k], k).toMatch(/^[01]{35}$/)
  })
  it('throws for a letter that a font does not have', () => {
    const none = { rect: () => undefined }
    expect(() => bigDots('?', () => undefined)).toThrow('big font')
    expect(() => text(none, '?', 0, 0, 1, '#ffffff')).toThrow('font')
  })
})
