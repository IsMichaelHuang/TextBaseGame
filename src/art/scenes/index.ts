import type { Painter } from './sky.ts'
import { crossroads } from './crossroads.ts'
import { downtown } from './downtown.ts'
import { policeStreet } from './police-street.ts'
import { taxAlley } from './tax-alley.ts'
import { title } from './title.ts'
import { trashAlley } from './trash-alley.ts'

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
  title: title,
  crossroads: crossroads,
  'tax-alley': taxAlley,
  'trash-alley': trashAlley,
  'police-street': policeStreet,
  downtown: downtown,
  'cookie-table': taxAlley,
  restaurant: taxAlley,
  hired: taxAlley,
  rejected: taxAlley,
  jail: taxAlley,
}
