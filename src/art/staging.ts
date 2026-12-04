import type { GameState, RoomId, Speaker } from '../story/types.ts'
import type { SceneId } from './scenes/index.ts'
import type { SpriteId } from './sprites/index.ts'

export interface Actor {
  who: 'player' | 'other' | 'extra'
  sprite: SpriteId
  x: number
  flip: boolean
}
export interface View {
  scene: SceneId
  actors: Actor[]
}

const OTHER_X = 94
const PLAYER_X = 184

/** The person each room is about. The scouts are special. */
const OTHER: Partial<Record<RoomId, SpriteId>> = {
  taxcula: 'taxcula',
  techlead: 'techlead',
  officer: 'officer',
  demi: 'demi',
  interview: 'manager',
}
const SCENE: Record<Exclude<RoomId, 'result'>, SceneId> = {
  crossroads: 'crossroads',
  taxcula: 'tax-alley',
  techlead: 'trash-alley',
  officer: 'police-street',
  demi: 'downtown',
  scouts: 'cookie-table',
  interview: 'restaurant',
}

export function speakerSprite(
  speaker: Speaker,
  state: GameState,
): SpriteId | null {
  if (speaker === 'narrator') return null
  if (speaker === 'player') return `look-${state.profile.look}`
  return speaker === 'scout' ? 'scout-leader' : speaker
}

export function staging(state: GameState): View {
  const player = speakerSprite('player', state) as SpriteId
  const you = (x: number): Actor => ({
    who: 'player', sprite: player, x, flip: true,
  })
  const other = (sprite: SpriteId, x = OTHER_X): Actor => ({
    who: 'other', sprite, x, flip: false,
  })
  const { room } = state
  if (room === 'result') {
    if (state.jailed) {
      return { scene: 'jail', actors: [other('officer'), you(PLAYER_X)] }
    }
    if (state.hired) {
      return { scene: 'hired', actors: [other('manager'), you(PLAYER_X)] }
    }
    return { scene: 'rejected', actors: [you(136)] }
  }
  const scene = SCENE[room]
  if (room === 'crossroads') return { scene, actors: [you(136)] }
  if (room === 'scouts') {
    const extra = (sprite: SpriteId, x: number): Actor => ({
      who: 'extra', sprite, x, flip: false,
    })
    return {
      scene,
      actors: [
        extra('sarah', 24),
        extra('scout', 64),
        other('scout-leader', 104),
        you(190),
      ],
    }
  }
  return { scene, actors: [other(OTHER[room] as SpriteId), you(PLAYER_X)] }
}
