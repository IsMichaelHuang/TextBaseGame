import { staging } from '../staging.ts'
import { createEngine } from '../../story/engine.ts'
import { ROOMS } from '../../story/rooms/index.ts'
import type { Look, Profile, Step } from '../../story/types.ts'
import { SPRITE_HEIGHT, type Bitmap } from '../render.ts'
import { getSprite, POSES, type SpriteId } from './index.ts'

// Colors of the face and of effects. A pose may add them.
const EFFECTS = new Set([
  '#ffffff', // teeth and eyes
  '#7d1428', // the inside of a mouth
  '#5c9ce8', // a tear
  '#9c6238', // coffee
  '#6b3c2a', // coffee
])
// The merge to 15 colors dropped these colors of the person from the
// standing sprite. The pose keeps them, and it keeps the hair as it is.
const MERGED_AWAY: Record<string, string[]> = {
  'look-2 cheer': ['#2a2a3e'], // a shadow of the jacket
  'taxcula hit': ['#524c66'], // the light of a shoe
  'techlead hit': ['#ffd9ae', '#7d5634'], // skin light, the laptop
}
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

    it('keeps the colors of its person', () => {
      const own = new Set(stand.pixels)
      const gone = MERGED_AWAY[`${id} ${pose}`] ?? []
      const count = new Map<string | null, number>()
      for (const c of b.pixels) count.set(c, (count.get(c) ?? 0) + 1)
      const foreign = [...count]
        .filter(([c, n]) => c && n >= 12)
        .filter(([c]) => ![...own, ...EFFECTS, ...gone].includes(c))
        .map(([c]) => c)
      expect(foreign).toEqual([])
    })

    it('leaves the left and right edges empty', () => {
      for (let y = 0; y < b.height; y++) {
        expect(b.pixels[y * b.width]).toBeNull()
        expect(b.pixels[y * b.width + b.width - 1]).toBeNull()
      }
    })

    it('keeps the feet on the ground', () => {
      const low = (x: Bitmap) => rows(x).slice(-1)[0]
      // The kick lifts one foot, and the standing foot stays on the row.
      const max = pose === 'kick' ? 0 : 1
      expect(Math.abs(low(b) - low(stand))).toBeLessThanOrEqual(max)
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
  it('are the 31 poses, no more and no less', () => {
    const engine = createEngine(ROOMS)
    const used = new Set<string>()
    const missing = new Set<string>()
    const profiles = (look: Look): Profile[] =>
      ['Ann', 'Zed'].flatMap((name) =>
        (['male', 'female', 'other'] as const).flatMap((gender) =>
          ['white', 'Asian'].flatMap((ethnicity) =>
            [true, false].map((likable) => ({
              name,
              gender,
              ethnicity,
              likable,
              look,
            })),
          ),
        ),
      )
    // The app shows staging(step.state) with the lines of the step.
    const check = (step: Step) => {
      const view = staging(step.state)
      for (const { poses } of step.lines) {
        for (const [who, pose] of Object.entries(poses ?? {})) {
          const actor = view.actors.find((a) => a.who === who)
          if (actor && POSES[actor.sprite]?.[pose]) {
            used.add(`${actor.sprite} ${pose}`)
          } else {
            missing.add(`${step.state.room}: ${who} ${pose}`)
          }
        }
      }
    }
    for (const look of [1, 2, 3, 4, 5, 6] as const) {
      for (const profile of profiles(look)) {
        const first = engine.start(profile)
        check(first)
        const seen = new Set<string>()
        const stack = [first.state]
        while (stack.length) {
          const s = stack.pop()!
          const key = JSON.stringify(s)
          if (seen.has(key)) continue
          seen.add(key)
          for (const c of engine.choices(s)) {
            const step = engine.pick(s, c.id)
            check(step)
            stack.push(step.state)
          }
        }
      }
    }
    expect([...missing]).toEqual([])
    expect([...used].sort()).toEqual(ALL.map((a) => a.join(' ')).sort())
  })
})
