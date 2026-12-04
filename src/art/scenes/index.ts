import type { Painter } from './sky.ts'
import { cookieTable } from './cookie-table.ts'
import { crossroads } from './crossroads.ts'
import { downtown } from './downtown.ts'
import { hired } from './hired.ts'
import { jail } from './jail.ts'
import { policeStreet } from './police-street.ts'
import { rejected } from './rejected.ts'
import { restaurant } from './restaurant.ts'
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

/** One painter for each place in the game. */
export const SCENES: Record<SceneId, Scene> = {
  title: title,
  crossroads: crossroads,
  'tax-alley': taxAlley,
  'trash-alley': trashAlley,
  'police-street': policeStreet,
  downtown: downtown,
  'cookie-table': cookieTable,
  restaurant: restaurant,
  hired: hired,
  rejected: rejected,
  jail: jail,
}
