// @vitest-environment jsdom
import { afterEach, vi } from 'vitest'
import type { Bitmap } from '../art/render.ts'
import { toCanvas } from './bitmap.ts'

const bitmap: Bitmap = {
  width: 3,
  height: 2,
  pixels: [null, '#ff0000', null, null, null, '#00ff00'],
}

afterEach(() => vi.restoreAllMocks())

describe('toCanvas', () => {
  it('makes a canvas of the bitmap size without a 2D context', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const canvas = toCanvas(bitmap)
    expect([canvas.width, canvas.height]).toEqual([3, 2])
  })

  it('paints each filled pixel and skips the empty ones', () => {
    const painted: [number, number, string][] = []
    const g = {
      fillStyle: '',
      fillRect(x: number, y: number) {
        painted.push([x, y, this.fillStyle])
      },
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      g as unknown as CanvasRenderingContext2D,
    )
    toCanvas(bitmap)
    expect(painted).toEqual([
      [1, 0, '#ff0000'],
      [2, 1, '#00ff00'],
    ])
  })
})
