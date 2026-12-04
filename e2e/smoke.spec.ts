import { test, expect } from '@playwright/test'

test('the page has the title and one h1, and no console error', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./')
  await expect(page).toHaveTitle('Job Interview')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('h1')).toHaveText('Job Interview')
  expect(errors).toEqual([])
})

test('the live region is in the page and empty before the game', async ({
  page,
}) => {
  await page.goto('./')
  const live = page.locator('#dialogue-line')
  await expect(live).toHaveCount(1)
  await expect(live).toBeEmpty()
  expect(await live.evaluate((n) => n.closest('[hidden]'))).toBeNull()
})

test('a page with no script says that it needs JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('./')
  await expect(page.locator('main p')).toHaveText(
    'Job Interview needs JavaScript. Turn it on and load the page again.',
  )
  await expect(page.locator('#motion')).toBeHidden()
  await context.close()
})
