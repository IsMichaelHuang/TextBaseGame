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
