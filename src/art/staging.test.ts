import { newGame } from '../story/engine.ts'
import type { GameState, RoomId } from '../story/types.ts'
import { staging, speakerSprite } from './staging.ts'
import { getSprite } from './sprites/index.ts'

const profile = {
  name: 'Ann',
  gender: 'other' as const,
  ethnicity: 'x',
  likable: true,
  look: 3 as const,
}
const at = (room: RoomId, more: Partial<GameState> = {}): GameState => ({
  ...newGame(profile),
  room,
  ...more,
})

const ROOMS: [RoomId, string, string | null][] = [
  ['crossroads', 'crossroads', null],
  ['taxcula', 'tax-alley', 'taxcula'],
  ['techlead', 'trash-alley', 'techlead'],
  ['officer', 'police-street', 'officer'],
  ['demi', 'downtown', 'demi'],
  ['scouts', 'cookie-table', 'scout-leader'],
  ['interview', 'restaurant', 'manager'],
]

describe('staging', () => {
  it.each(ROOMS)('%s uses scene %s', (room, scene, other) => {
    const v = staging(at(room))
    expect(v.scene).toBe(scene)
    const sprites = v.actors.filter((a) => a.who === 'other')
    expect(sprites.map((a) => a.sprite)).toEqual(other ? [other] : [])
  })
  it('puts the player at the right, flipped, with the chosen look', () => {
    const p = staging(at('taxcula')).actors.find((a) => a.who === 'player')
    expect(p).toMatchObject({ sprite: 'look-3', x: 184, flip: true })
    const o = staging(at('taxcula')).actors.find((a) => a.who === 'other')
    expect(o).toMatchObject({ x: 94, flip: false })
  })
  it('stands alone at the crossroads', () => {
    expect(staging(at('crossroads')).actors).toEqual([
      { who: 'player', sprite: 'look-3', x: 136, flip: true },
    ])
  })
  it('adds two scouts as extras', () => {
    const extras = staging(at('scouts')).actors.filter(
      (a) => a.who === 'extra',
    )
    expect(extras.map((a) => a.sprite)).toEqual(['sarah', 'scout'])
  })
  it('shows the result: jail, hired, rejected', () => {
    const who = (s: Partial<GameState>) => {
      const v = staging(at('result', s))
      return [v.scene, v.actors.map((a) => a.sprite)]
    }
    expect(who({ jailed: true })).toEqual(['jail', ['officer', 'look-3']])
    expect(who({ hired: true })).toEqual(['hired', ['manager', 'look-3']])
    expect(who({})).toEqual(['rejected', ['look-3']])
  })
  it('keeps every actor inside the canvas and apart', () => {
    const states = [
      ...ROOMS.map(([r]) => at(r)),
      at('result', { jailed: true }),
      at('result', { hired: true }),
      at('result'),
    ]
    for (const s of states) {
      const boxes = staging(s).actors.map((a) => {
        const w = getSprite(a.sprite).width
        expect(a.x).toBeGreaterThanOrEqual(0)
        expect(a.x + w).toBeLessThanOrEqual(320)
        return [a.x, a.x + w]
      })
      boxes.forEach((a, i) =>
        boxes.slice(i + 1).forEach((b) => {
          const overlap = Math.min(a[1], b[1]) - Math.max(a[0], b[0])
          expect(overlap).toBeLessThanOrEqual(12)
        }),
      )
    }
  })
})

describe('speakerSprite', () => {
  it('gives null for the narrator and the sprite of the speaker', () => {
    const s = at('scouts')
    expect(speakerSprite('narrator', s)).toBeNull()
    expect(speakerSprite('player', s)).toBe('look-3')
    expect(speakerSprite('scout', s)).toBe('scout-leader')
    expect(speakerSprite('taxcula', s)).toBe('taxcula')
    expect(speakerSprite('manager', s)).toBe('manager')
  })
})
