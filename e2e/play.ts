import { expect, type Page } from '@playwright/test'

export interface Person {
  name: string
  gender: 'Male' | 'Female' | 'Other'
  ethnicity: string
  likable: boolean
}
export const ANN: Person = {
  name: 'Ann',
  gender: 'Female',
  ethnicity: 'Asian',
  likable: true,
}
export const ZED_WHITE: Person = {
  name: 'Zed',
  gender: 'Male',
  ethnicity: 'white',
  likable: false,
}
export const ZED_ASIAN: Person = { ...ZED_WHITE, ethnicity: 'Asian' }
export const WIN = [
  'North',
  'Tweet about',
  'Just run',
  ...Array<string>(8).fill('Samoas'),
]

const next = (page: Page) => page.locator('.dialogue-next')
// The live region is empty on the score card. This keeps its last text.
const lastSaid = (page: Page) =>
  page.evaluate(() => (window as unknown as { said?: string }).said ?? '')
const choices = (page: Page) => page.locator('.choices button')

/** Open the game, with reduced motion unless told otherwise. */
export async function open(page: Page, reduced = true) {
  const reducedMotion = reduced ? 'reduce' : 'no-preference'
  await page.emulateMedia({ reducedMotion })
  await page.addInitScript(() => {
    new MutationObserver(() => {
      const text = document.getElementById('dialogue-line')?.textContent
      if (text) (window as unknown as { said: string }).said = text
    }).observe(document, {
      subtree: true,
      childList: true,
      characterData: true,
    })
  })
  await page.goto('./')
}

export async function startForm(page: Page) {
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.getByLabel('First name')).toBeFocused()
}

export async function fillForm(page: Page, who: Person) {
  await page.getByLabel('First name').fill(who.name)
  await page.getByLabel('Ethnicity').fill(who.ethnicity)
  const radio = (name: string) =>
    page.getByRole('radio', { name, exact: true })
  await radio(who.gender).check()
  await radio(who.likable ? 'Likable' : 'Not likable').check()
  await page.getByRole('button', { name: 'Start' }).click()
}

/** Press "Next" until the lines end. Returns the lines it read. */
export async function readLines(page: Page): Promise<string[]> {
  const lines: string[] = []
  const any = page.locator('.dialogue-next:visible, .choices button, .again')
  await expect(any.first()).toBeVisible()
  for (;;) {
    // With reduced motion the last line ends the dialogue at once.
    const text = await lastSaid(page)
    if (lines.at(-1) !== text) lines.push(text)
    if (await next(page).isHidden()) break
    await next(page).click()
  }
  await expect(page.locator('.choices button, .again').first()).toBeVisible()
  return lines
}

/**
 * Do something that picks a choice. A pick in the 300 ms lock does
 * nothing, so try again. The old buttons carry a mark. A real pick
 * replaces them, even when the next step shows the same text.
 */
export async function pick(page: Page, act: () => Promise<void>) {
  const old = page.locator('.choices button[data-old]')
  await expect(async () => {
    await choices(page).evaluateAll((all) =>
      all.forEach((b) => b.setAttribute('data-old', '')),
    )
    await act()
    await expect(old).toHaveCount(0, { timeout: 300 })
  }).toPass()
}

export async function choose(page: Page, text: string) {
  const button = page.locator('.choices button', { hasText: text })
  await pick(page, () => button.click({ timeout: 2000 }))
}

/** Read lines and press "Continue" until real choices or the score card. */
export async function settle(page: Page): Promise<string[]> {
  const all: string[] = []
  for (;;) {
    all.push(...(await readLines(page)))
    if (await page.locator('.again').isVisible()) return all
    const buttons = choices(page)
    const only = (await buttons.count()) === 1
    if (!only || !(await buttons.first().innerText()).includes('Continue')) {
      return all
    }
    await choose(page, 'Continue')
  }
}

/** Fill the form, then make each pick. Returns every line it read. */
export async function playRun(
  page: Page,
  who: Person,
  picks: string[],
): Promise<string[]> {
  await startForm(page)
  await fillForm(page, who)
  const all = await settle(page)
  for (const pick of picks) {
    await choose(page, pick)
    all.push(...(await settle(page)))
  }
  return all
}
