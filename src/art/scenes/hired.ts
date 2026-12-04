import { diner } from './restaurant.ts'
import type { Painter } from './sky.ts'

/** The same restaurant, dressed for a party. */
export function hired(p: Painter) {
  diner(p, true)
}
