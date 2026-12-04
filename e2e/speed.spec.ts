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
  // Route 1 reaches title, crossroads, tax-alley, downtown, cookie-table,
  // restaurant and hired.
  await playRun(page, ANN, WIN)
  // Route 2 reaches trash-alley and rejected.
  await again(page, ZED_WHITE, [
    'East', ...Array<string>(3).fill(STAND), 'Just run',
  ])
  // Route 3 reaches police-street and jail.
  await again(page, ZED_ASIAN, [
    'South', ...Array<string>(4).fill('Say something'),
  ])
  const marks = (
    await page.evaluate(() =>
      performance
        .getEntriesByType('measure')
        .map((m) => ({ name: m.name, ms: Math.round(m.duration) })),
    )
  ).filter((m) => m.name.startsWith('scene:'))
  const seen = new Set(marks.map((m) => m.name))
  const wanted = IDS.map((id) => `scene:${id}`)
  expect(
    IDS.filter((id) => !seen.has(`scene:${id}`)).map(
      (id) => `no route reached ${id}`,
    ),
  ).toEqual([])
  expect([...seen].filter((n) => !wanted.includes(n))).toEqual([])
  const slow = marks.filter((m) => m.ms >= 500)
  const times = marks.map((m) => `${m.name}=${m.ms}`).join(' ')
  expect(slow, `a scene took 500 ms or more. Times: ${times}`).toEqual([])
})
