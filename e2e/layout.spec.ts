import { test, expect, type Page } from '@playwright/test'
import {
  ANN,
  ZED_WHITE,
  choose,
  fillForm,
  open,
  playRun,
  readLines,
  settle,
  startForm,
} from './play.ts'

const SIZES = [
  [320, 640],
  [375, 667],
  [667, 375],
  [320, 256],
] as const

const flat = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  )

for (const [width, height] of SIZES) {
  test(`no sideways scroll, cookie 11 works at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await open(page)
    expect(await flat(page)).toBe(true)
    await startForm(page)
    expect(await flat(page)).toBe(true)
    await fillForm(page, ANN)
    await settle(page)
    expect(await flat(page)).toBe(true)
    for (const pick of ['North', 'Tweet about', 'Just run']) {
      await choose(page, pick)
      await settle(page)
    }
    expect(await flat(page)).toBe(true)
    await choose(page, 'Caramel Chocolate Chip')
    await settle(page)
    expect(await flat(page)).toBe(true)
    await expect(page.locator('.dialogue-text')).toContainText('Caramel')
  })
}

const ROOMS: [string, string[]][] = [
  ['crossroads', []],
  ['taxcula', ['North']],
  ['techlead', ['East']],
  ['officer', ['South']],
  ['demi', ['West']],
  ['scouts', ['North', 'Tweet about', 'Just run']],
]
for (const [room, picks] of ROOMS) {
  test(`the first choice of ${room} shows at 667x375`, async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 })
    await open(page)
    await playRun(page, ANN, picks)
    const box = await page.locator('.choices button').first().boundingBox()
    const view = await page.evaluate(() => ({
      y: window.scrollY,
      h: window.innerHeight,
    }))
    expect(view.y).toBe(0)
    expect(box).not.toBeNull()
    expect(box?.y).toBeGreaterThanOrEqual(0)
    const seen = (box?.y ?? 0) + Math.min(box?.height ?? 0, 44)
    expect(seen).toBeLessThanOrEqual(view.h)
  })
}

for (const reduced of [true, false]) {
  test(`a double click on Continue skips no room (reduced ${reduced})`, async ({
    page,
  }) => {
    await open(page, reduced)
    await startForm(page)
    await fillForm(page, ZED_WHITE)
    await readLines(page)
    await choose(page, 'West')
    await readLines(page)
    await choose(page, 'Just run')
    await readLines(page)
    const go = page.getByRole('button', { name: 'Continue' })
    await expect(async () => {
      await go.dblclick({ timeout: 2000 })
      await expect(go).toHaveCount(0, { timeout: 300 })
    }).toPass()
    const title = page.locator('.hud h2')
    await expect(title).toHaveText('Further West: Girl Scouts')
    await readLines(page)
    await expect(title).toHaveText('Further West: Girl Scouts')
    await expect(go).toBeVisible()
  })
}

test('the title breaks only between its two words at 640x360', async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 360 })
  await open(page)
  const lines = await page.locator('h1').evaluate((h) => {
    const text = h.firstChild as Text
    const word = document.createRange()
    word.setStart(text, text.data.indexOf(' ') + 1)
    word.setEnd(text, text.data.length)
    const first = document.createRange()
    first.setStart(text, 0)
    first.setEnd(text, text.data.indexOf(' '))
    return [first, word].map((r) => r.getClientRects().length)
  })
  expect(lines).toEqual([1, 1])
})
