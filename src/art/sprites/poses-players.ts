import type { MaterialId } from '../materials.ts'
import type { Shape, SpriteDef } from '../render.ts'
import { mood, type Mood, type MouthColors } from './faces.ts'
import {
  along,
  hand,
  join,
  lean,
  limb,
  part,
  shift,
  turn,
  warp,
  type Part,
  type Pt,
} from './move.ts'
import { head, legs, suit } from './parts.ts'
import { LOOKS, PAPER, PAPER_LINES, type PlayerId } from './players.ts'

/** What a pose needs to know about one look. */
interface Kit {
  skin: MaterialId
  jacket: MaterialId
  trousers: MaterialId
  /** The head with its hair and the face of a mood. */
  head(face: Mood): Part
  torso: Part
  /** A sleeve from one point to another. */
  arm(a: Pt, b: Pt): Shape
  legs: Shape[]
  /** The paper and its lines, moved from the standing place. */
  paper(dx: number, dy: number, degrees?: number): Part
}

const HIPS = 46
/**
 * Look 2 has no spare color in hurt and cheer. Without these changes the
 * merge to 15 colors takes the hair. Its sleeves have no shadow and its
 * mouth uses the colors of its suit.
 */
const TIGHT = ['look-2 hurt', 'look-2 cheer']
const TIGHT_MOUTH: MouthColors = { inside: '#862050', teeth: '#fffbe8' }

function kit(id: PlayerId, pose: string): Kit {
  const tight = TIGHT.includes(`${id} ${pose}`)
  const [skin, jacket, tie, hair, extras = {}] = LOOKS[id]
  const { trousers = jacket, backHair = [], dots = [] } = extras
  return {
    skin,
    jacket,
    trousers,
    head: (face) =>
      part(
        [...backHair, ...head(skin), ...hair],
        [
          ...mood(face, skin, 25, 12, extras, tight ? TIGHT_MOUTH : {}),
          ...dots,
        ],
      ),
    torso: part(suit(jacket, tie)),
    arm: (a, b) => limb(jacket, a, b, tight ? { flat: 1 } : undefined),
    legs: legs(trousers, 'black'),
    paper: (dx, dy, degrees = 0) => {
      const p = shift(part([PAPER], PAPER_LINES), dx, dy)
      return degrees ? turn(p, 39 + dx, 42 + dy, degrees) : p
    },
  }
}

interface PoseDef {
  width: number
  build(k: Kit): Part
}

const LEAN_KICK = -0.15
const LEAN_HURT = -0.15

const POSE_DEFS: Record<'kick' | 'hurt' | 'cheer' | 'sad', PoseDef> = {
  // The near leg kicks to the front. The far leg stays on the ground.
  kick: {
    width: 56,
    build: (k) => {
      const kicking = part(
        [
          limb(k.trousers, [20, 49, 3.8], [38, 48, 3.1]),
          ['polygon', 'black', [38, 43, 43, 43, 44, 54, 38, 54]],
        ],
        [[44, 45, 1, 8, '#524c66']],
      )
      const upper = join(
        part([k.arm([34, 29, 3], [42, 25, 2.6])]),
        k.torso,
        k.paper(6, -26),
        part([hand(k.skin, 44, 24.5)]),
        part([
          k.arm([14.5, 29, 3.4], [8, 37, 2.9]),
          hand(k.skin, 7, 40),
        ]),
      )
      return join(
        part(k.legs.slice(0, 2)),
        kicking,
        lean(upper, HIPS, LEAN_KICK),
        along(k.head('determined'), HIPS, LEAN_KICK),
      )
    },
  },
  // The body bends back, one hand is up and the paper flies away.
  hurt: {
    width: 58,
    build: (k) => {
      const upper = join(
        k.torso,
        part([
          k.arm([14.5, 29, 3.4], [8, 37, 2.9]),
          hand(k.skin, 7, 40),
        ]),
      )
      // The raised arm is in front of the face, so it comes last.
      const raised = part([
        k.arm([31.5, 29, 3], [38, 24, 2.8]),
        k.arm([38, 24, 2.8], [33, 17, 2.6]),
        hand(k.skin, 31.5, 13.5),
      ])
      return join(
        part(k.legs),
        lean(upper, HIPS, LEAN_HURT),
        k.paper(8, -30, 25),
        along(k.head('hurt'), HIPS, LEAN_HURT),
        raised,
      )
    },
  },
  // Both arms are up and the paper is high.
  cheer: {
    width: 52,
    build: (k) => {
      const upper = join(
        part([
          k.arm([34, 29, 3], [41, 17, 2.8]),
          k.arm([41, 17, 2.8], [42, 9, 2.6]),
        ]),
        k.torso,
        k.paper(3, -32),
        part([hand(k.skin, 42, 8)]),
        part([
          k.arm([14.5, 29, 3.4], [8, 17, 3]),
          k.arm([8, 17, 3], [7, 9, 2.7]),
          hand(k.skin, 6.5, 6.5),
        ]),
      )
      return join(part(k.legs), upper, k.head('cheer'))
    },
  },
  // The head is down, the shoulders are low and the paper hangs.
  sad: {
    width: 48,
    build: (k) => {
      const low = (p: Part) =>
        warp(p, (x, y) => [x + 0.06 * (HIPS - y), HIPS - (HIPS - y) * 0.88])
      const upper = join(
        part([k.arm([34, 31, 3], [37, 45, 2.6])]),
        low(k.torso),
        k.paper(-1, 14),
        part([hand(k.skin, 37, 48.5)]),
        part([k.arm([14.5, 31, 3.4], [12.5, 43.5, 2.9])]),
        part([hand(k.skin, 12.5, 47)]),
      )
      return join(part(k.legs), upper, shift(k.head('sad'), 3, 4))
    },
  },
}

export function playerPoses(id: PlayerId): Record<string, SpriteDef> {
  return Object.fromEntries(
    Object.entries(POSE_DEFS).map(([name, { width, build }]) => {
      const { shapes, dots } = build(kit(id, name))
      return [name, { width, shapes, dots }]
    }),
  )
}
