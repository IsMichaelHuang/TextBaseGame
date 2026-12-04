/** Color ramps for the sprites: shadow, base and light. */
export type Ramp = readonly [shadow: string, base: string, light: string]

/** The dark line around every shape. */
export const OUTLINE = '#1b1126'

export type MaterialId =
  | 'fair'
  | 'tan'
  | 'deep'
  | 'olive'
  | 'pale'
  | 'brown'
  | 'black'
  | 'blond'
  | 'ginger'
  | 'grey'
  | 'navy'
  | 'charcoal'
  | 'green'
  | 'teal'
  | 'red'
  | 'wine'
  | 'white'
  | 'cape'
  | 'cardboard'
  | 'gold'
  | 'khaki'
  | 'denim'
  | 'paper'
  | 'purple'
  | 'blue'

export const MATERIALS: Record<MaterialId, Ramp> = {
  fair: ['#b5654a', '#eaa77c', '#ffd9ae'],
  tan: ['#8f4f30', '#c98552', '#ecb47e'],
  deep: ['#4a2a24', '#804634', '#b07a52'],
  olive: ['#9a6238', '#d49c62', '#f2c990'],
  pale: ['#6b7f8e', '#a9bdb4', '#e4efd6'],
  brown: ['#3d221f', '#6b3c2a', '#9c6238'],
  black: ['#17131f', '#2c2838', '#524c66'],
  blond: ['#a8692a', '#e0a83c', '#ffe07a'],
  ginger: ['#7a2a1a', '#c2502a', '#e88a44'],
  grey: ['#565064', '#888296', '#bcb8c4'],
  navy: ['#1b2850', '#304a8c', '#5278c4'],
  charcoal: ['#2a2a3e', '#46485f', '#6c7090'],
  green: ['#1d4a32', '#327a46', '#62b060'],
  teal: ['#17505c', '#258490', '#5cc4c0'],
  red: ['#7d1428', '#c9283c', '#f4625a'],
  wine: ['#4c1434', '#862050', '#b84478'],
  white: ['#9a96b8', '#d8d6e8', '#ffffff'],
  cape: ['#1c1432', '#332552', '#5a4588'],
  cardboard: ['#7d5634', '#b88850', '#e2bc80'],
  gold: ['#a8691e', '#f0b42c', '#fff08a'],
  khaki: ['#7a6444', '#b09a6c', '#dccb9a'],
  denim: ['#24365e', '#3c5a8c', '#6488b8'],
  paper: ['#b8a488', '#f0e2c0', '#fffbe8'],
  purple: ['#3c2468', '#643c9c', '#9468cc'],
  blue: ['#1e3a7a', '#2c62b8', '#5c9ce8'],
}
