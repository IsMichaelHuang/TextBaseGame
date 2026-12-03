import { hasCoolName, isWhite } from './profile.ts'
import type { GameState } from './types.ts'

export interface ScoreRow {
  label: string
  points: number
  won: boolean
}
export const POINTS_NEEDED = 6

export function scoreRows(state: GameState): ScoreRow[] {
  const { profile } = state
  return [
    { label: 'Likable', points: 3, won: profile.likable },
    { label: 'Bought the right cookies', points: 2, won: state.cookiesWon },
    { label: 'Name starts with A to I', points: 1, won: hasCoolName(profile) },
    { label: 'Male', points: 1, won: profile.gender === 'male' },
    { label: 'White', points: 1, won: isWhite(profile) },
  ]
}

export function totalPoints(state: GameState): number {
  return scoreRows(state).reduce((sum, r) => sum + (r.won ? r.points : 0), 0)
}

export function achievements(state: GameState): string[] {
  const { profile } = state
  const lines = [`Money left: $${state.money}`]
  if (state.hasSubstance) lines.push('You found drugs!!!!!')
  if (state.cookiesWon) {
    lines.push('You found the secret Girl Scout cookies combo!!!!!')
  }
  if (hasCoolName(profile)) lines.push('Your name was cool.')
  if (profile.gender === 'male') {
    lines.push('Sad. But men tend to be hired more.')
  }
  if (isWhite(profile)) {
    lines.push("Double sad. But the color of one's skin matters.")
  }
  if (profile.likable) lines.push('I am glad we both think you are likable.')
  return lines
}
