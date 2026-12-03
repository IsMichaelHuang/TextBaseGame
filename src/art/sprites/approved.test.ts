import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { getSprite, POSES, type SpriteId } from './index.ts'

// Michael approved these 31 poses. A fingerprint is the first 16
// characters of the SHA-256 of the width, the height and the pixels.
const APPROVED: Record<string, string> = {
'look-1 cheer': 'a5314aa31df0804e',
  'look-1 hurt': '1ee136a122f24cc6',
  'look-1 kick': 'e87af636ac42446d',
  'look-1 sad': '2260f27d379380fc',
  'look-2 cheer': '5b1f1f7735143931',
  'look-2 hurt': '8a4bc15b551b4639',
  'look-2 kick': '06541e49712a08ac',
  'look-2 sad': 'da7811e839e2e6b0',
  'look-3 cheer': 'aa155f47556fc198',
  'look-3 hurt': 'b54c86c7895542eb',
  'look-3 kick': '240b6124dfaac829',
  'look-3 sad': '878cf31fce4ecefb',
  'look-4 cheer': '120a06c89981add6',
  'look-4 hurt': '479b3d7af54e01c4',
  'look-4 kick': '411d56810745eb9a',
  'look-4 sad': 'cda7c4ced4aae1c8',
  'look-5 cheer': '10b0adf2ac7dd3f2',
  'look-5 hurt': '8a6cd66fc8f07dc0',
  'look-5 kick': 'f881049cc41d288b',
  'look-5 sad': 'fe1eb71a00348837',
  'look-6 cheer': '2f94a27230b73f5d',
  'look-6 hurt': 'eb3db63c0d932984',
  'look-6 kick': 'b951f15733674d65',
  'look-6 sad': 'a54091c362e0bb96',
  'taxcula hit': '71fd7ff8765d385a',
  'techlead hit': 'af0b837403c515f2',
  'demi grab': '8af0349d6d15bc32',
  'demi scared': 'aeb0473911fefab4',
  'officer angry': 'bd041d17f10cbad2',
  'manager nod': '784521c54477d8d5',
  'manager shake': '839ec424946757b7',
}

function fingerprint(id: SpriteId, pose: string): string {
  const b = getSprite(id, pose)
  return createHash('sha256')
    .update(JSON.stringify([b.width, b.height, b.pixels]))
    .digest('hex')
    .slice(0, 16)
}

const ALL = Object.entries(POSES).flatMap(([id, set]) =>
  Object.keys(set ?? {}).map((pose) => [id as SpriteId, pose] as const),
)

describe('the approved poses', () => {
  it('are the 31 that Michael approved', () => {
    expect(ALL.map((a) => a.join(' ')).sort()).toEqual(
      Object.keys(APPROVED).sort(),
    )
  })

  it.each(ALL)('%s %s has not changed', (id, pose) => {
    expect(
      fingerprint(id, pose),
      `The pose "${id} ${pose}" changed. A changed pose needs a new ` +
        'approval by Michael. Then put the new fingerprint in this file.',
    ).toBe(APPROVED[`${id} ${pose}`])
  })
})
