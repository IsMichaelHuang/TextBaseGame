import type { Painter } from './sky.ts'
import { taxAlley } from './tax-alley.ts'

export type { Painter }
export type SceneId =
  | 'title'
  | 'crossroads'
  | 'tax-alley'
  | 'trash-alley'
  | 'police-street'
  | 'downtown'
  | 'cookie-table'
  | 'restaurant'
  | 'hired'
  | 'rejected'
  | 'jail'
export type Scene = (p: Painter) => void

/** Scenes that have no art yet use the first street. */
export const SCENES: Record<SceneId, Scene> = {
  title: taxAlley,
  crossroads: taxAlley,
  'tax-alley': taxAlley,
  'trash-alley': taxAlley,
  'police-street': taxAlley,
  downtown: taxAlley,
  'cookie-table': taxAlley,
  restaurant: taxAlley,
  hired: taxAlley,
  rejected: taxAlley,
  jail: taxAlley,
}
