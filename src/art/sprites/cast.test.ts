import { approvedBitmaps } from '../../test/approved-sheet.ts'
import { SPRITE_HEIGHT, type Bitmap } from '../render.ts'
import { getSprite, SPRITES, type SpriteId } from './index.ts'

const NAMES: Record<SpriteId, string> = {
  'look-1': 'Look 1',
  'look-2': 'Look 2',
  'look-3': 'Look 3',
  'look-4': 'Look 4',
  'look-5': 'Look 5',
  'look-6': 'Look 6',
  taxcula: 'Count Taxcula',
  techlead: 'TechLead',
  officer: 'The officer',
  demi: 'Demi Lovato',
  'scout-leader': 'Scout leader',
  scout: 'Scout',
  sarah: 'Sarah',
  manager: 'The manager',
}
const IDS = Object.keys(NAMES) as SpriteId[]
const approved = approvedBitmaps()

/** The first row that has a pixel, and the last. */
function rows(b: Bitmap): [number, number] {
  const used = (y: number) =>
    b.pixels.slice(y * b.width, (y + 1) * b.width).some(Boolean)
  const all = [...Array(b.height).keys()].filter(used)
  return [all[0], all[all.length - 1]]
}
const tall = (id: SpriteId) => {
  const [top, bottom] = rows(getSprite(id))
  return bottom - top + 1
}

describe('the approved cast', () => {
  it('has all 14 people', () => {
    expect(IDS).toHaveLength(14)
    expect(Object.keys(SPRITES).sort()).toEqual([...IDS].sort())
  })

  it.each(IDS)('%s equals the approved sheet in every pixel', (id) => {
    expect(getSprite(id)).toEqual(approved.get(NAMES[id]))
  })

  it.each(IDS)('%s is 48 to 60 wide and 76 high', (id) => {
    const { width, height } = getSprite(id)
    expect(width).toBeGreaterThanOrEqual(48)
    expect(width).toBeLessThanOrEqual(60)
    expect(height).toBe(SPRITE_HEIGHT)
  })

  it.each(IDS)('%s has 15 colors or fewer', (id) => {
    const colors = new Set(getSprite(id).pixels.filter(Boolean))
    expect(colors.size).toBeGreaterThan(0)
    expect(colors.size).toBeLessThanOrEqual(15)
  })

  it.each(IDS)('%s leaves the left and right edges empty', (id) => {
    const { width, height, pixels } = getSprite(id)
    for (let y = 0; y < height; y++) {
      expect(pixels[y * width]).toBeNull()
      expect(pixels[y * width + width - 1]).toBeNull()
    }
  })

  it('lets only the hair of Look 3 touch the top', () => {
    const touches = IDS.filter((id) => rows(getSprite(id))[0] === 0)
    expect(touches).toEqual(['look-3'])
  })

  it.each(['scout-leader', 'scout', 'sarah'] as const)(
    '%s is 70 to 80 percent as tall as the manager',
    (id) => {
      const ratio = tall(id) / tall('manager')
      expect(ratio).toBeGreaterThanOrEqual(0.7)
      expect(ratio).toBeLessThanOrEqual(0.8)
    },
  )

  it('gives the same bitmap each time', () => {
    expect(getSprite('manager')).toBe(getSprite('manager'))
  })

  it('gives the standing sprite for a pose that does not exist', () => {
    expect(getSprite('manager', 'dance')).toBe(getSprite('manager'))
  })
})
