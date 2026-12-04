import type { Rooms } from '../engine.ts'
import { crossroads } from './crossroads.ts'
import { demi } from './demi.ts'
import { interview } from './interview.ts'
import { officer } from './officer.ts'
import { result } from './result.ts'
import { scouts } from './scouts.ts'
import { taxcula } from './taxcula.ts'
import { techlead } from './techlead.ts'

export const ROOMS: Rooms = {
  crossroads,
  taxcula,
  techlead,
  officer,
  demi,
  scouts,
  interview,
  result,
}
