import { test, expect } from '@playwright/test'
import {
  ANN,
  WIN,
  ZED_ASIAN,
  ZED_WHITE,
  choose,
  open,
  playRun,
} from './play.ts'

test('Ann wins and keeps $20', async ({ page }) => {
  await open(page)
  const lines = await playRun(page, ANN, WIN)
  expect(lines.join('\n')).toContain('Chicken Dinner')
  await expect(page.locator('.total')).toHaveText('6 points, 6 needed')
  await expect(page.locator('.achievements')).toContainText(
    'Money left: $20',
  )
})

test('Zed is not hired', async ({ page }) => {
  await open(page)
  const lines = await playRun(page, ZED_WHITE, ['West', 'Just run'])
  expect(lines.join('\n')).toContain('You Lose')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    'You did not get the job',
  )
  await expect(page.locator('.rows li')).toHaveCount(5)
})

test('wrong answers send Zed to jail', async ({ page }) => {
  await open(page)
  const lines = await playRun(page, ZED_ASIAN, [
    'South',
    ...Array<string>(4).fill('Say something'),
  ])
  expect(lines.join('\n')).toContain('You Lose')
  await expect(page.locator('.rows')).toHaveCount(0)
  await expect(page.locator('.again')).toBeVisible()
})

test('Play again keeps the answers and starts at $0', async ({ page }) => {
  await open(page)
  await playRun(page, ANN, WIN)
  await expect(page.locator('.achievements')).toContainText('$20')
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(page.getByLabel('First name')).toHaveValue('Ann')
  await expect(page.getByLabel('Ethnicity')).toHaveValue('Asian')
  await expect(page.getByRole('radio', { name: 'Female' })).toBeChecked()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.locator('.hud .money')).toHaveText('$0')
  await expect(page.locator('.hud h2')).toHaveText('The Heart of Hollywood')
})

test('the page asks nobody else and has no console error', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  const seen: { url: string; type: string }[] = []
  page.on('request', (r) => {
    if (r.url().startsWith('http')) {
      seen.push({ url: r.url(), type: r.resourceType() })
    }
  })
  await open(page)
  const play = page.getByRole('button', { name: 'Play', exact: true })
  await expect(play).toBeVisible()
  const mark = seen.length
  await playRun(page, ZED_WHITE, ['West', 'Just run'])
  await expect(page.locator('.again')).toBeVisible()
  const origin = new URL(page.url()).origin
  expect(seen.length).toBeGreaterThan(0)
  for (const r of seen) expect(new URL(r.url).origin).toBe(origin)
  for (const r of seen.slice(mark)) expect(r.type).toBe('font')
  expect(errors).toEqual([])
})

test('the bar shows no money before its line', async ({ page }) => {
  await open(page)
  await playRun(page, ZED_WHITE, ['North'])
  const money = page.locator('.hud .money')
  await expect(money).toHaveText('$0')
  await choose(page, 'Kick him')
  const said = page.locator('#dialogue-line')
  const next = page.locator('.dialogue-next')
  await expect(said).toContainText('assault him')
  while (!(await said.innerText()).includes('You gain 40 bucks.')) {
    await expect(money).toHaveText('$0')
    await next.click()
  }
  await expect(money).toHaveText('$40')
})
