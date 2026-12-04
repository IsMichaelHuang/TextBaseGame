import { hasCoolName, isWhite, parseProfile } from './profile.ts'
import type { ProfileInput } from './profile.ts'
import type { Profile } from './types.ts'

const input = (over: Partial<ProfileInput> = {}): ProfileInput => ({
  name: 'Ann',
  gender: 'female',
  ethnicity: 'Asian',
  personality: 'likable',
  look: '3',
  ...over,
})
const profileOf = (over: Partial<Profile>): Profile => ({
  name: 'Ann',
  gender: 'male',
  ethnicity: 'white',
  likable: true,
  look: 1,
  ...over,
})
const nameOf = (name: string) => {
  const r = parseProfile(input({ name }))
  return 'profile' in r ? r.profile.name : null
}
const errorsOf = (over: Partial<ProfileInput>) => {
  const r = parseProfile(input(over))
  return 'errors' in r ? r.errors : null
}

describe('parseProfile', () => {
  it('builds a profile from good input', () => {
    expect(parseProfile(input({ name: '  Ann  ' }))).toEqual({
      profile: {
        name: 'Ann',
        gender: 'female',
        ethnicity: 'Asian',
        likable: true,
        look: 3,
      },
    })
  })

  it('maps the personality and every look', () => {
    const r = parseProfile(input({ personality: 'not-likable', look: '6' }))
    expect(r).toMatchObject({ profile: { likable: false, look: 6 } })
  })

  it('accepts 12 and 24 characters', () => {
    expect(nameOf('a'.repeat(12))).toBe('a'.repeat(12))
    expect(errorsOf({ ethnicity: 'b'.repeat(24) })).toBeNull()
  })

  it('rejects 0, 13 and 25 characters', () => {
    expect(errorsOf({ name: '' })?.name).toBeTruthy()
    expect(errorsOf({ name: 'a'.repeat(13) })?.name).toBeTruthy()
    expect(errorsOf({ ethnicity: '' })?.ethnicity).toBeTruthy()
    expect(errorsOf({ ethnicity: 'b'.repeat(25) })?.ethnicity).toBeTruthy()
  })

  it('counts spaces only as 0 characters', () => {
    expect(errorsOf({ name: '   ' })?.name).toBeTruthy()
  })

  it('keeps markup, accents and emoji unchanged', () => {
    expect(nameOf('<b>Al</b>')).toBe('<b>Al</b>')
    expect(nameOf('Éric')).toBe('Éric')
    expect(nameOf('🎉')).toBe('🎉')
  })

  it('counts an emoji as one character', () => {
    expect(nameOf('🎉'.repeat(12))).toBe('🎉'.repeat(12))
    expect(errorsOf({ name: '🎉'.repeat(13) })?.name).toBeTruthy()
  })

  it('keeps an emoji joined with U+200D', () => {
    const family = '👨\u200D👩\u200D👧'
    expect(nameOf(family)).toBe(family)
  })

  it('rejects a letter with 100 stacked accents', () => {
    expect(errorsOf({ name: 'A' + '\u0301'.repeat(100) })?.name).toBeTruthy()
  })

  it('removes control and direction characters', () => {
    expect(nameOf('A\u0000n\u202En\u2066')).toBe('Ann')
    expect(nameOf('A\u200Bn\uFEFFn')).toBe('Ann')
  })

  it('treats a name with only U+200B as empty', () => {
    expect(errorsOf({ name: '\u200B' })?.name).toBeTruthy()
  })

  it('rejects values that the form never sends', () => {
    expect(errorsOf({ gender: 'robot' })?.gender).toBeTruthy()
    expect(errorsOf({ personality: 'mean' })?.personality).toBeTruthy()
    expect(errorsOf({ look: '0' })?.look).toBeTruthy()
    expect(errorsOf({ look: '7' })?.look).toBeTruthy()
    expect(errorsOf({ look: '2.5' })?.look).toBeTruthy()
  })

  it('reports every bad field at once', () => {
    const e = errorsOf({ name: '', gender: 'x', look: 'x' })
    expect(Object.keys(e ?? {}).sort()).toEqual(['gender', 'look', 'name'])
  })
})

describe('hasCoolName', () => {
  it.each(['Ann', 'ivy', 'Ian'])('is true for %s', (name) => {
    expect(hasCoolName(profileOf({ name }))).toBe(true)
  })
  it.each(['Jo', 'zed', 'Éric', '7up', '🎉'])('is false for %s', (name) => {
    expect(hasCoolName(profileOf({ name }))).toBe(false)
  })
})

describe('isWhite', () => {
  it.each(['white', ' WHITE ', 'White'])('is true for "%s"', (ethnicity) => {
    expect(isWhite(profileOf({ ethnicity }))).toBe(true)
  })
  it.each(['Asian', 'Whitest'])('is false for "%s"', (ethnicity) => {
    expect(isWhite(profileOf({ ethnicity }))).toBe(false)
  })
})
