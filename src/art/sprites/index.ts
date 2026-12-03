import { renderSprite, type Bitmap, type SpriteDef } from '../render.ts'
import { DEMI } from './demi.ts'
import { MANAGER } from './manager.ts'
import { OFFICER } from './officer.ts'
import { PLAYERS, type PlayerId } from './players.ts'
import { SCOUTS, type ScoutId } from './scouts.ts'
import { TAXCULA } from './taxcula.ts'
import { TECHLEAD } from './techlead.ts'

export type SpriteId =
  | PlayerId
  | ScoutId
  | 'taxcula'
  | 'techlead'
  | 'officer'
  | 'demi'
  | 'manager'

/** The standing version of every person. */
export const SPRITES: Record<SpriteId, SpriteDef> = {
  ...PLAYERS,
  taxcula: TAXCULA,
  techlead: TECHLEAD,
  officer: OFFICER,
  demi: DEMI,
  ...SCOUTS,
  manager: MANAGER,
}

/** Other poses by person and pose name. No pose exists yet. */
const POSES: Partial<Record<SpriteId, Record<string, SpriteDef>>> = {}

const rendered = new Map<SpriteDef, Bitmap>()

/** Draws a person on first use and keeps the result. */
export function getSprite(id: SpriteId, pose?: string): Bitmap {
  const def = (pose && POSES[id]?.[pose]) || SPRITES[id]
  let bitmap = rendered.get(def)
  if (!bitmap) {
    bitmap = renderSprite(def)
    rendered.set(def, bitmap)
  }
  return bitmap
}
