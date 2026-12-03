// @vitest-environment jsdom
import { afterEach, vi } from 'vitest'
import { createMotion } from './motion.ts'

afterEach(() => vi.unstubAllGlobals())

function fakeQuery(matches: boolean) {
  let fire: (e: { matches: boolean }) => void = () => {}
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: (_: string, f: typeof fire) => (fire = f),
  }))
  return (m: boolean) => fire({ matches: m })
}

describe('createMotion', () => {
  it('is on without matchMedia', () => {
    expect(createMotion().on).toBe(true)
  })
  it('is off when the system asks for less motion', () => {
    fakeQuery(true)
    expect(createMotion().on).toBe(false)
  })
  it('follows a change of the system until the player toggles', () => {
    const change = fakeQuery(false)
    const m = createMotion()
    const seen: boolean[] = []
    m.onChange((on) => seen.push(on))
    change(true)
    expect(m.on).toBe(false)
    m.toggle()
    expect(m.on).toBe(true)
    change(true)
    expect(m.on).toBe(true)
    expect(seen).toEqual([false, true])
  })
})
