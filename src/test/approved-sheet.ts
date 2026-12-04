import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import type { Bitmap } from '../art/render.ts'

const SHEET = new URL(
  '../../docs/reference/character-sheet.html',
  import.meta.url,
)
const PEOPLE = 14

interface FakeCanvas {
  width: number
  height: number
  fills: [x: number, y: number, color: string][]
  getContext: () => object
}

/** A stand-in canvas that records each pixel the sheet paints. */
function fakeCanvas(): FakeCanvas {
  const canvas: FakeCanvas = {
    width: 0,
    height: 0,
    fills: [],
    getContext() {
      let color = ''
      return {
        set fillStyle(value: string) {
          color = value
        },
        fillRect(x: number, y: number) {
          canvas.fills.push([x, y, color.toLowerCase()])
        },
      }
    },
  }
  return canvas
}

/**
 * Runs the approved drawing code of the character sheet and returns
 * every person by the name on the sheet. For tests only.
 */
export function approvedBitmaps(): Map<string, Bitmap> {
  const html = readFileSync(SHEET, 'utf8')
  const start = html.indexOf('<script>') + '<script>'.length
  const end = html.indexOf('function street')
  if (start < '<script>'.length || end < start) {
    throw new Error('The sheet script was not found')
  }
  const result = '[CAST.map(c => c.n), CAST.map(draw)]'
  const code = `${html.slice(start, end)}\n;${result}`
  const [names, canvases] = runInNewContext(code, {
    document: { createElement: fakeCanvas },
  }) as [string[], FakeCanvas[]]
  if (names.length !== PEOPLE) {
    throw new Error(`Expected ${PEOPLE} people, found ${names.length}`)
  }
  return new Map(
    names.map((name, i) => {
      const { width, height, fills } = canvases[i]
      const pixels = new Array<string | null>(width * height).fill(null)
      for (const [x, y, color] of fills) pixels[y * width + x] = color
      return [name, { width, height, pixels }]
    }),
  )
}

/** Runs the street of the approved sheet. It returns 320 by 180 colors. */
export function approvedStreet(): string[] {
  const html = readFileSync(SHEET, 'utf8')
  const start = html.indexOf('function street')
  const end = html.indexOf('const $=')
  const outline = /OL\s*=\s*'(#[0-9a-fA-F]{6})'/.exec(html)
  if (start < 0 || end < start || !outline) {
    throw new Error('The street of the sheet was not found')
  }
  const grid = new Array<string>(320 * 180).fill('')
  let color = ''
  const g = {
    set fillStyle(value: string) {
      color = value.toLowerCase()
    },
    fillRect(x: number, y: number, w: number, h: number) {
      for (let j = Math.max(0, y); j < Math.min(180, y + h); j++)
        for (let i = Math.max(0, x); i < Math.min(320, x + w); i++)
          grid[j * 320 + i] = color
    },
  }
  const code = `const OL='${outline[1]}';${html.slice(start, end)}\n;street`
  const street = runInNewContext(code) as (g: object) => void
  street(g)
  return grid
}
