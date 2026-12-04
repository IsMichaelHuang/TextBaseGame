import { test, expect, type Page } from '@playwright/test'
import { ANN, WIN, fillForm, open, playRun, startForm } from './play.ts'

type Counter = { __osc: number }
const picture = (page: Page) =>
  page.locator('.stage canvas').evaluate((c) =>
    (c as HTMLCanvasElement).toDataURL(),
  )
const money = (page: Page) => page.locator('.money')

/** Waits until the canvas shows the same picture in a row: no wipe or
 *  other effect runs. A pair is 60 ms apart, so a breath step is rare. */
async function settled(page: Page) {
  await expect(async () => {
    const a = await picture(page)
    await page.waitForTimeout(60) // the gap between the two pictures
    const b = await picture(page)
    await page.waitForTimeout(60)
    const c = await picture(page)
    expect(a === b && b === c).toBe(true)
  }).toPass()
}

/** Two pictures of the canvas, 600 ms apart. The test measures time. */
async function twoPictures(page: Page) {
  const first = await picture(page)
  await page.waitForTimeout(600)
  return [first, await picture(page)]
}

/** The picture changes at some time in a second. Breathing is slow.
 *  The fixed waits measure time itself. */
async function moves(page: Page) {
  const first = await picture(page)
  const seen = [first]
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(100)
    seen.push(await picture(page))
  }
  return new Set(seen).size > 1
}

test('with motion off the picture holds still and lines are complete', async ({
  page,
}) => {
  await open(page, true)
  await startForm(page)
  await fillForm(page, ANN)
  await expect(page.locator('.dialogue-next')).toBeFocused()
  expect(await page.locator('.untyped').textContent()).toBe('')
  const [a, b] = await twoPictures(page)
  expect(a).toBe(b)
  expect(await moves(page)).toBe(false)
})

test('with motion on the picture moves', async ({ page }) => {
  await open(page, false)
  await startForm(page)
  await fillForm(page, ANN)
  await expect(page.locator('.dialogue-next')).toBeFocused()
  expect(await moves(page)).toBe(true)
})

test('the Motion button works in the middle of a game', async ({ page }) => {
  await open(page, false)
  await startForm(page)
  await fillForm(page, ANN)
  const button = page.getByRole('button', { name: 'Motion' })
  await button.click()
  await expect(page.locator('body')).toHaveClass(/still/)
  expect(await moves(page)).toBe(false)
  await button.click()
  await expect(page.locator('body')).not.toHaveClass(/still/)
  expect(await moves(page)).toBe(true)
})

test('with motion on the money ends at $40 after the kick', async ({
  page,
}) => {
  await open(page, false)
  await playRun(page, ANN, ['North', 'Kick him'])
  await expect(money(page)).toHaveText('$40')
  await expect(page.locator('[role=status]').last()).toBeAttached()
})

test('a win run with motion on ends on the score card', async ({ page }) => {
  test.setTimeout(120_000)
  await open(page, false)
  await playRun(page, ANN, WIN)
  await expect(page.locator('.again')).toBeVisible()
  await expect(page.locator('.total')).toHaveText('6 points, 6 needed')
})

/** Press "Next", or pick the first choice when no line is left. */
async function forward(page: Page) {
  const next = page.locator('.dialogue-next')
  if (await next.isVisible()) await next.click()
  else {
    await page.waitForTimeout(400) // the 300 ms lock of the choices
    await page.locator('.choices button').first().click()
  }
  await page.waitForTimeout(300)
}

test('muted in the middle of a game, the page makes no new sound', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as Counter & {
      AudioContext: typeof AudioContext
    }
    w.__osc = 0
    const Real = w.AudioContext
    w.AudioContext = class extends Real {
      createOscillator() {
        w.__osc++
        return super.createOscillator()
      }
    }
  })
  const count = () =>
    page.evaluate(() => (window as unknown as Counter).__osc)
  await open(page, false)
  await startForm(page)
  await fillForm(page, ANN)
  await expect.poll(count).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Sound' }).click()
  await expect(page.getByRole('button', { name: 'Sound' }))
    .toHaveAttribute('aria-pressed', 'false')
  const before = await count()
  // More lines, with typing and a choice. The fixed waits in `forward`
  // give the typing time to run, so that a sound could start.
  for (let i = 0; i < 4; i++) await forward(page)
  expect(await count()).toBe(before)
  await page.getByRole('button', { name: 'Sound' }).click()
  const quiet = await count()
  await forward(page)
  await expect.poll(count).toBeGreaterThan(quiet)
})

/** Focus must stay on the page controls, never on the body. */
async function watchFocus(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __lost: number }
    w.__lost = 0
    setInterval(() => {
      if (document.activeElement === document.body) w.__lost++
    }, 5)
  })
}
const lost = (page: Page) =>
  page.evaluate(() => (window as unknown as { __lost: number }).__lost)

test('during a wipe the focus stays on the controls', async ({ page }) => {
  await open(page, false)
  await startForm(page)
  await fillForm(page, ANN)
  await expect(page.locator('.dialogue-next')).toBeFocused()
  for (let i = 0; i < 3; i++) await page.locator('.dialogue-next').click()
  const buttons = page.locator('.choices button')
  await expect(buttons.first()).toBeFocused()
  await page.waitForTimeout(400) // the choices ignore a click for 300 ms
  await watchFocus(page)
  await buttons.first().click() // a new room: the wipe starts
  await expect(page.locator('.hud h2')).toHaveText('North: Tax Collector')
  await expect(page.locator('.dialogue-next')).toBeFocused()
  await settled(page) // the wipe is over
  expect(await lost(page)).toBe(0)
  await expect(page.locator('.dialogue-next')).toBeFocused()
})

const TOP_LEFT = `(() => {
  const c = document.querySelector('.stage canvas');
  return Array.from(c.getContext('2d').getImageData(0, 0, 60, 30).data)
    .join(',');
})()`

/** Press Enter until the third room shows. Returns the sky of the stage. */
async function enterToScouts(page: Page, gap: number) {
  await startForm(page)
  await fillForm(page, ANN)
  const title = page.locator('.hud h2')
  for (let i = 0; i < 400; i++) {
    if ((await title.textContent())?.includes('Girl Scouts')) break
    await page.keyboard.press('Enter')
    await page.waitForTimeout(gap)
  }
  await expect(title).toHaveText('Further West: Girl Scouts')
  await settled(page)
  return page.evaluate(TOP_LEFT)
}

test('a fast player ends in the right room with the right scene', async ({
  page,
}) => {
  test.setTimeout(90_000)
  await open(page, true)
  const slow = await enterToScouts(page, 20)
  await page.goto('./')
  await open(page, false)
  const fast = await enterToScouts(page, 20)
  expect(fast).toBe(slow)
  await expect(page.locator('.dialogue-next')).toBeFocused()
})
