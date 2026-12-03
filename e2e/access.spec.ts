import AxeBuilder from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'
import {
  ANN,
  WIN,
  fillForm,
  open,
  pick,
  playRun,
  startForm,
} from './play.ts'

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function noViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(tags)
    .analyze()
  const report = violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  )
  expect(report, report.join('\n')).toEqual([])
}

test('axe finds no problem on title, form, room, shop, score card', async ({
  page,
}) => {
  await open(page)
  await noViolations(page)
  await startForm(page)
  await noViolations(page)
  await fillForm(page, ANN)
  await expect(page.locator('.dialogue-next')).toBeVisible()
  await noViolations(page)
  await page.goto('./')
  await playRun(page, ANN, ['North', 'Tweet about', 'Just run'])
  await expect(page.locator('.hud h2')).toHaveText(/Girl Scouts/)
  await noViolations(page)
  await page.goto('./')
  await playRun(page, ANN, WIN)
  await expect(page.locator('.total')).toBeVisible()
  await noViolations(page)
})

const focused = (page: Page) =>
  page.evaluate(() => document.activeElement !== document.body)

test('the win run works with the keyboard only', async ({ page }) => {
  await open(page)
  const key = (k: string) => page.keyboard.press(k)
  const next = page.locator('.dialogue-next')
  const press = async (k: string) => {
    await pick(page, () => key(k))
    expect(await focused(page)).toBe(true)
  }
  const read = async () => {
    while (await next.isVisible()) await key('Enter')
    await expect(
      page.locator('.choices button, .again').first(),
    ).toBeFocused()
  }
  await key('Enter')
  await page.keyboard.type('Ann')
  await key('Tab')
  await page.keyboard.type('Asian')
  await key('Tab')
  await key('ArrowDown') // Male, then Female
  await key('Tab')
  await key('Space') // Likable
  await key('Tab')
  await key('Tab')
  await key('Enter') // Start
  await read()
  // North, tweet, Continue, run, Continue
  for (const k of ['1', '1', 'Enter', '4', 'Enter']) {
    await press(k)
    await read()
  }
  for (let i = 0; i < 8; i++) {
    await press('1')
    await read()
  }
  await press('Enter') // Continue to the interview
  await read()
  await press('Enter') // Continue to the result
  await expect(page.locator('.again')).toBeVisible()
  await expect(page.locator('.total')).toHaveText('6 points, 6 needed')
  await expect(
    page.getByRole('heading', { name: 'You got the job!' }),
  ).toBeFocused()
  expect(await focused(page)).toBe(true)
})

for (const [name, key] of [
  ['Enter', 'Enter'],
  ['Space', ' '],
] as const) {
  test(`a held ${name} key picks no choice`, async ({ page }) => {
    await open(page, false)
    await startForm(page)
    await fillForm(page, ANN)
    await expect(page.locator('.dialogue-next')).toBeFocused()
    await expect(page.locator('.untyped')).toHaveText('')
    await page.keyboard.press(key) // line 2 starts
    for (let i = 0; i < 50; i++) {
      await page.keyboard.down(key)
      await page.waitForTimeout(50)
    }
    const buttons = page.locator('.choices button')
    await expect(buttons).toHaveCount(4)
    await page.keyboard.up(key)
    await expect(buttons).toHaveCount(4)
    await expect(page.locator('.hud h2')).toHaveText('The Heart of Hollywood')
    await page.keyboard.press(key)
    await expect(page.locator('.hud h2')).toHaveText('North: Tax Collector')
  })
}

test('motion off in the middle of a step shows the next line at once', async ({
  page,
}) => {
  await open(page, false)
  await startForm(page)
  await fillForm(page, ANN)
  const text = page.locator('.dialogue-text')
  await expect(page.locator('.dialogue-next')).toBeFocused()
  await page.getByRole('button', { name: 'Motion' }).click()
  await expect(page.getByRole('button', { name: 'Motion' })).toBeFocused()
  await expect(page.locator('.untyped')).toHaveText('') // line 1 done
  await page.locator('.dialogue-next').click() // line 2 starts
  // No retry here: the whole line must be there at once.
  expect(await page.locator('.untyped').textContent()).toBe('')
  await expect(text).toContainText('Which route would you take?')
})
