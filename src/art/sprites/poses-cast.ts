import type { Dot, SpriteDef } from '../render.ts'
import * as demi from './demi.ts'
import { mood, MOUTH, O, W } from './faces.ts'
import {
  along,
  bend,
  hand,
  join,
  lean,
  limb,
  part,
  shift,
  turn,
  type Part,
} from './move.ts'
import * as manager from './manager.ts'
import * as officer from './officer.ts'
import * as taxcula from './taxcula.ts'
import * as techlead from './techlead.ts'

const FLAT = { flat: 1 } as const
const def = (width: number, p: Part): SpriteDef => ({
  width,
  shapes: p.shapes,
  dots: p.dots,
})
// ---- Count Taxcula: a kick between the legs ------------------------------

/** A wide white eye with a small pupil. `at` is its left column. */
const staring = (at: number, y: number): Dot[] => [
  [at, y, 5, 5, O],
  [at + 1, y + 1, 3, 3, W],
  [at + 3, y + 2, 1, 2, O],
]

const TAX_KNEES = part([
  ['polygon', 'black', [22, 46, 31, 46, 31, 57, 27, 67, 22, 67]],
  ['polygon', 'black', [21, 65, 27, 65, 32, 68, 32, 70, 21, 70]],
  ['polygon', 'black', [30, 46, 37, 46, 36, 67, 31, 67]],
  ['polygon', 'black', [30, 65, 36, 65, 41, 68, 41, 70, 30, 70]],
])

const TAX_LEAN = 0.25

function taxculaHit(): SpriteDef {
  const forward = (shapes: Part['shapes']) =>
    bend(part(shapes), 48, TAX_LEAN, 0.85)
  const hands = part([
    limb('cape', [22, 34, 3.6], [27, 44, 3.2]),
    limb('cape', [27, 44, 3.2], [31, 51, 2.6]),
    limb('cape', [43, 34, 3.6], [41, 44, 3.2]),
    limb('cape', [41, 44, 3.2], [34, 51, 2.6]),
    hand('pale', 30.5, 52.5, 2.7),
    hand('pale', 34, 53, 2.7),
  ])
  const face: Dot[] = [
    ...staring(26, 11),
    ...staring(33, 11),
    [26, 8, 5, 1, O],
    [33, 8, 5, 1, O],
    [32, 16, 1, 3, '#6b7f8e'],
    [27, 19, 10, 5, O],
    [28, 20, 8, 3, MOUTH],
    [28, 20, 1, 3, W],
    [35, 20, 1, 3, W],
    [31, 22, 3, 1, '#c9283c'],
  ]
  const skull = part(taxcula.HEAD, face)
  // The ledger drifts to the right and turns by 35 degrees.
  const falling = turn(
    shift(part(taxcula.LEDGER.slice(0, 1), taxcula.LEDGER_LINES), 26, -3),
    50,
    43,
    35,
  )
  return def(
    60,
    join(
      bend(part(taxcula.CAPE), 69, 0.12, 0.96),
      bend(part(taxcula.COLLAR), 48, 0.17, 0.85),
      TAX_KNEES,
      forward(taxcula.COAT),
      falling,
      hands,
      along(skull, 48, TAX_LEAN, 5),
    ),
  )
}

// ---- TechLead: thrown back, the mug and the sign fly ---------------------

const SPLASH = '#9c6238'
const DARK_SPLASH = '#6b3c2a'

function techleadHit(): SpriteDef {
  const k = -0.17
  const upper = join(
    part([
      limb('charcoal', [34, 29, 3.2], [40, 24, 3]),
      limb('charcoal', [40, 24, 3], [46, 14, 2.8]),
    ]),
    part(techlead.HOODIE),
    part([
      limb('charcoal', [14.5, 29, 3.4], [10, 31, 3]),
      hand('fair', 9, 30.5),
    ]),
  )
  // The mug turns 65 degrees so that its mouth faces right. Then it moves
  // to the end of the raised arm.
  const mug = turn(part(techlead.CUP), 45.5, 27, 65)
  // The sign falls to the lower left and turns by 24 degrees.
  const sign = turn(
    shift(part(techlead.LAPTOP.slice(0, 1), techlead.LOGO), 3, 11),
    15,
    57.5,
    24,
  )
  // Drops of coffee as (x, y, width, height), around the mouth of the mug.
  const coffee = part(
    [],
    [
      [50, 6, 2, 2, SPLASH],
      [52, 3, 2, 2, SPLASH],
      [53, 7, 1, 2, DARK_SPLASH],
      [48, 2, 1, 2, SPLASH],
      [51, 10, 1, 2, DARK_SPLASH],
      [53, 11, 1, 1, SPLASH],
      [47, 5, 1, 1, DARK_SPLASH],
    ],
  )
  return def(
    56,
    join(
      part(techlead.LEGS, techlead.PATCH),
      sign,
      lean(upper, 46, k),
      shift(mug, 1, -17),
      coffee,
      along(
        part(
          [...techlead.HEAD, ...techlead.HAIR],
          [
            ...techlead.FRECKLES,
            ...mood('hurt', 'fair', 25, 12),
          ],
        ),
        46,
        k,
        -1,
      ),
    ),
  )
}

// ---- Demi Lovato: grabs and is scared ------------------------------------

function demiHead(face: Dot[]): Part {
  return part(
    [...demi.HAIR_BEHIND, ...demi.HEAD, ...demi.HAIR_FRONT],
    [...face, ...demi.EARRING],
  )
}
const demiBody = (k: number) =>
  lean(part(demi.JACKET, demi.EDGES), 46, k)

function demiGrab(): SpriteDef {
  const k = 0.28
  const arms = part([
    limb('black', [38, 29, 3], [51, 30, 2.6]),
    hand('olive', 53, 30.5, 2.6),
  ])
  const near = part([
    limb('black', [19.3, 31, 3.2], [49, 36, 2.8]),
    hand('olive', 51.5, 36.5, 2.6),
  ])
  return def(
    58,
    join(
      arms,
      part(demi.LEGS),
      demiBody(k),
      near,
      along(demiHead(mood('wide', 'olive')), 46, k, 2),
    ),
  )
}

function demiScared(): SpriteDef {
  const k = -0.1
  const cheeks = part([
    limb('black', [12.8, 29, 3.2], [8, 27, 2.8]),
    limb('black', [8, 27, 2.8], [15, 18, 2.6]),
    hand('olive', 16.5, 17.5, 2.5),
    limb('black', [31.3, 29, 3], [38, 26, 2.8]),
    limb('black', [38, 26, 2.8], [31.5, 18, 2.6]),
    hand('olive', 30, 17.5, 2.5),
  ])
  return def(
    54,
    join(
      part(demi.LEGS),
      demiBody(k),
      along(demiHead(mood('scared', 'olive')), 46, k),
      cheeks,
    ),
  )
}

// ---- The officer: points and shouts ---------------------------------------

function officerAngry(): SpriteDef {
  const pointing = part([
    limb('blue', [36, 29, 3.4], [48, 29, 3]),
    hand('fair', 50, 29, 2.8),
    limb('fair', [52, 28, 1.2], [57, 28, 1]),
  ])
  const hip = part([
    limb('blue', [13.5, 29, 3.8], [6.5, 38, 3.3]),
    limb('blue', [6.5, 38, 3.3], [12.5, 46, 2.8]),
    hand('fair', 14, 47, 2.9),
  ])
  const face: Dot[] = [
    ...officer.GLASSES,
    [22, 10, 3, 1, O],
    [25, 11, 3, 1, O],
    [29, 11, 3, 1, O],
    [32, 10, 3, 1, O],
    [23, 19, 7, 4, O],
    [24, 19, 5, 1, '#fff08a'],
    [24, 20, 5, 2, '#3d221f'],
  ]
  return def(
    60,
    join(
      pointing,
      part(officer.LEGS),
      part(officer.UNIFORM),
      hip,
      along(
        part(
          [...officer.HEAD, ...officer.CAP],
          [...face, ...officer.CAP_BADGE],
        ),
        46,
        0.05,
        1,
      ),
      part([], officer.BADGES),
    ),
  )
}

// ---- The manager: nods and shakes ----------------------------------------

function managerHead(name: 'friendly' | 'closed', dx: number, dy: number) {
  const face = mood(name, 'fair', 25 - (name === 'closed' ? 2 : 0), 12, {
    brow: manager.BROW,
  })
  return shift(
    part([...manager.HEAD, ...manager.HAIR], [...face, ...manager.HEAD_DOTS]),
    dx,
    dy,
  )
}

const managerBase = (arm: Part, head: Part) =>
  join(
    part(manager.FAR_ARM),
    part(manager.LEGS),
    part(manager.BLAZER, manager.NAME_TAG),
    part(manager.CLIPBOARD, manager.PAPER_LINES),
    arm,
    head,
  )

function managerNod(): SpriteDef {
  // The clipboard hangs from the near hand. The far arm gives a thumbs up.
  const ink = (x: number, y: number): Dot => [x, y, 3, 1, O]
  const thumbsUp = part(
    [
      limb('red', [35, 29, 3.4], [44, 30, 3]),
      limb('red', [44, 30, 3], [46.5, 30, 2.6]),
      hand('fair', 50.5, 30, 4.2),
      [
        'polygon',
        'fair',
        [47, 27, 51, 27, 51, 23, 50, 22, 48, 22, 47, 23],
        { flat: 1 },
      ],
    ],
    [ink(51, 28), ink(51, 30), ink(51, 32)],
  )
  const hanging = shift(
    part(manager.CLIPBOARD, manager.PAPER_LINES),
    -22,
    0,
  )
  return def(
    58,
    join(
      part(manager.LEGS),
      part(manager.BLAZER, manager.NAME_TAG),
      hanging,
      part(manager.NEAR_ARM),
      thumbsUp,
      managerHead('friendly', 1, 2),
    ),
  )
}

function managerShake(): SpriteDef {
  const palm = part([
    limb('red', [13.5, 29, 3.8], [10, 38, 3.3]),
    limb('red', [10, 38, 3.3], [15, 36, 3]),
    limb('fair', [19, 33, 1.4], [22.5, 30, 1.3], FLAT),
    hand('fair', 17, 33, 3.6),
    limb('fair', [14.5, 30, 1.2], [14, 24, 1.1], FLAT),
    limb('fair', [17, 29.5, 1.2], [17, 22.5, 1.1], FLAT),
    limb('fair', [19.5, 30, 1.2], [20.5, 24, 1.1], FLAT),
  ])
  return def(52, managerBase(palm, managerHead('closed', -1, 0)))
}

export const CAST_POSES = {
  taxcula: { hit: taxculaHit() },
  techlead: { hit: techleadHit() },
  demi: { grab: demiGrab(), scared: demiScared() },
  officer: { angry: officerAngry() },
  manager: { nod: managerNod(), shake: managerShake() },
}
