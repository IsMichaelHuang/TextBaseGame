import type { Page } from '@playwright/test'
import { test, expect } from '@playwright/test'
import {
  ANN, WIN, ZED_ASIAN, ZED_WHITE, choose, fillForm, open, playRun, settle,
  type Person,
} from './play.ts'

const IDS = [
  'title', 'crossroads', 'tax-alley', 'trash-alley', 'police-street',
  'downtown', 'cookie-table', 'restaurant', 'hired', 'rejected', 'jail',
]
const STAND = '(Stand there, confused)'

/** Press "Play again", fill the form, then make each pick. */
async function again(page: Page, who: Person, picks: string[]) {
  await page.getByRole('button', { name: 'Play again' }).click()
  await fillForm(page, who)
  await settle(page)
  for (const pick of picks) {
    await choose(page, pick)
    await settle(page)
  }
}

test('every scene paints fast on a slow processor', async ({ page }) => {
  // A processor 4 times slower makes the whole run slow.
  test.setTimeout(300_000)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await open(page)
  await playRun(page, ANN, WIN)
  await again(page, ZED_WHITE, [
    'East', ...Array<string>(3).fill(STAND), 'Just run',
  ])
  await again(page, ZED_ASIAN, [
    'South', ...Array<string>(4).fill('Say something'),
  ])
  const marks = await page.evaluate(() =>
    performance
      .getEntriesByType('measure')
      .map((m) => ({ name: m.name, ms: Math.round(m.duration) })),
  )
  console.log(JSON.stringify(marks))
  expect(marks.map((m) => m.name).sort()).toEqual(
    IDS.map((id) => `scene:${id}`).sort(),
  )
  for (const m of marks) expect(m.ms, m.name).toBeLessThan(500)
})
