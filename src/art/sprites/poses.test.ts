import { staging } from '../staging.ts'
import { createEngine, newGame } from '../../story/engine.ts'
import { ROOMS } from '../../story/rooms/index.ts'
import type { Line, Look, RoomId } from '../../story/types.ts'
import { SPRITE_HEIGHT, type Bitmap } from '../render.ts'
import { getSprite, POSES, type SpriteId } from './index.ts'

const PLAYER_POSES = ['kick', 'hurt', 'cheer', 'sad']
// The 31 poses, typed out by hand.
const LIST: Partial<Record<SpriteId, string[]>> = {
  'look-1': PLAYER_POSES,
  'look-2': PLAYER_POSES,
  'look-3': PLAYER_POSES,
  'look-4': PLAYER_POSES,
  'look-5': PLAYER_POSES,
  'look-6': PLAYER_POSES,
  taxcula: ['hit'],
  techlead: ['hit'],
  demi: ['grab', 'scared'],
  officer: ['angry'],
  manager: ['nod', 'shake'],
}
const ALL = Object.entries(LIST).flatMap(([id, names]) =>
  (names as string[]).map((pose) => [id as SpriteId, pose] as const),
)

/** The used rows, the first and the last. */
function rows(b: Bitmap): number[] {
  const used = (y: number) =>
    b.pixels.slice(y * b.width, (y + 1) * b.width).some(Boolean)
  return [...Array(b.height).keys()].filter(used)
}
/** The middle column of the pixels in the two lowest rows. */
function middle(b: Bitmap, from = 0): number {
  const low = rows(b).slice(-2)
  const xs = low.flatMap((y) =>
    [...Array(b.width).keys()].filter(
      (x) => x >= from && b.pixels[y * b.width + x],
    ),
  )
  return (Math.min(...xs) + Math.max(...xs)) / 2
}

describe('the poses', () => {
  it('has 31 poses and no other', () => {
    expect(ALL).toHaveLength(31)
    const found = Object.fromEntries(
      Object.entries(POSES).map(([id, set]) => [id, Object.keys(set).sort()]),
    )
    const want = Object.fromEntries(
      Object.entries(LIST).map(([id, n]) => [id, [...(n as string[])].sort()]),
    )
    expect(found).toEqual(want)
  })

  describe.each(ALL)('%s %s', (id, pose) => {
    const b = getSprite(id, pose)
    const stand = getSprite(id)

    it('differs from the standing sprite', () => {
      expect(b).not.toBe(stand)
      expect(b.pixels).not.toEqual(stand.pixels)
    })

    it('is 48 to 60 wide and 76 high', () => {
      expect(b.width).toBeGreaterThanOrEqual(48)
      expect(b.width).toBeLessThanOrEqual(60)
      expect(b.width).toBeGreaterThanOrEqual(stand.width)
      expect(b.height).toBe(SPRITE_HEIGHT)
    })

    it('has 15 colors or fewer', () => {
      expect(new Set(b.pixels.filter(Boolean)).size).toBeLessThanOrEqual(15)
    })

    it('leaves the left and right edges empty', () => {
      for (let y = 0; y < b.height; y++) {
        expect(b.pixels[y * b.width]).toBeNull()
        expect(b.pixels[y * b.width + b.width - 1]).toBeNull()
      }
    })

    it('keeps the feet on the ground', () => {
      if (pose === 'kick') return
      const low = (x: Bitmap) => rows(x).slice(-1)[0]
      expect(Math.abs(low(b) - low(stand))).toBeLessThanOrEqual(1)
    })

    it('keeps the body in place', () => {
      // The kick lifts one foot, so only the standing foot counts.
      const from = pose === 'kick' ? 25 : 0
      expect(
        Math.abs(middle(b, from) - middle(stand, from)),
      ).toBeLessThanOrEqual(3)
    })
  })

  it('gives the standing sprite for a pose that does not exist', () => {
    expect(getSprite('manager', 'kick')).toBe(getSprite('manager'))
  })
})

describe('the poses of the story', () => {
  it('exist for the person on the stage', () => {
    const engine = createEngine(ROOMS)
    const missing = new Set<string>()
    const check = (rooms: RoomId[], lines: Line[], look: Look) => {
      for (const { poses } of lines) {
        if (!poses) continue
        for (const [who, pose] of Object.entries(poses)) {
          const found = rooms.some((room) => {
            const state = { ...newGame(profile(look)), room }
            const actor = staging(state).actors.find((a) => a.who === who)
            return actor && (POSES[actor.sprite]?.[pose] || false)
          })
          if (!found) missing.add(`${rooms.join(' or ')}: ${who} ${pose}`)
        }
      }
    }
    const profile = (look: Look) => ({
      name: 'Ann',
      gender: 'male' as const,
      ethnicity: 'white',
      likable: true,
      look,
    })
    for (const look of [1, 2, 3, 4, 5, 6] as const) {
      for (const likable of [true, false]) {
        const first = engine.start({ ...profile(look), likable })
        const seen = new Set<string>()
        const stack = [first.state]
        check([first.state.room], first.lines, look)
        while (stack.length) {
          const s = stack.pop()!
          const key = JSON.stringify(s)
          if (seen.has(key)) continue
          seen.add(key)
          for (const c of engine.choices(s)) {
            const step = engine.pick(s, c.id)
            check([s.room, step.state.room], step.lines, look)
            stack.push(step.state)
          }
        }
      }
    }
    expect([...missing]).toEqual([])
  })
})
