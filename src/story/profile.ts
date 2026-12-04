import type { Gender, Look, Profile } from './types.ts'

export interface ProfileInput {
  name: string
  gender: string
  ethnicity: string
  personality: string
  look: string
}
export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>

// Control characters, direction controls, zero-width space and BOM.
// U+200D stays, because it joins the parts of some emoji.
const HIDDEN = new RegExp(
  '[\\p{Cc}\\u202A-\\u202E\\u2066-\\u2069\\u200B\\uFEFF]',
  'gu',
)
const GENDERS: readonly string[] = ['male', 'female', 'other']
const segmenter = new Intl.Segmenter()

// Returns the clean text, or null when the length is wrong.
function cleanText(raw: string, max: number): string | null {
  const text = raw.replace(HIDDEN, '').trim()
  const shown = [...segmenter.segment(text)].length
  if (shown < 1 || shown > max || [...text].length > 64) return null
  return text
}

export function parseProfile(
  input: ProfileInput,
): { profile: Profile } | { errors: ProfileErrors } {
  const errors: ProfileErrors = {}
  const name = cleanText(input.name, 12)
  const ethnicity = cleanText(input.ethnicity, 24)
  if (name === null) errors.name = 'Enter a name with 1 to 12 characters.'
  if (ethnicity === null) {
    errors.ethnicity = 'Enter an ethnicity with 1 to 24 characters.'
  }
  if (!GENDERS.includes(input.gender)) errors.gender = 'Pick a gender.'
  if (!['likable', 'not-likable'].includes(input.personality)) {
    errors.personality = 'Pick a personality.'
  }
  if (!/^[1-6]$/.test(input.look)) errors.look = 'Pick a look.'
  if (name === null || ethnicity === null || Object.keys(errors).length) {
    return { errors }
  }
  return {
    profile: {
      name,
      gender: input.gender as Gender,
      ethnicity,
      likable: input.personality === 'likable',
      look: Number(input.look) as Look,
    },
  }
}

export function isWhite(profile: Profile): boolean {
  return profile.ethnicity.trim().toLowerCase() === 'white'
}

// Only the letters A to I count. The old game also let digits pass.
export function hasCoolName(profile: Profile): boolean {
  return /^[a-i]/i.test(profile.name)
}
