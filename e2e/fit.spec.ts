import AxeBuilder from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'
import {
  ZED_ASIAN,
  choose,
  fillForm,
  open,
  settle,
  startForm,
} from './play.ts'

// The sizes of criterion 2 in docs/plans/fit-the-window.md.
const SIZES = [
  [1920, 1080],
  [1280, 720],
  [1280, 600],
  [1024, 768],
  [768, 1024],
  [390, 664],
  [375, 553],
  [360, 560],
  [320, 568],
  [844, 340],
  [667, 331],
  [568, 320],
] as const
// Windows between the 12, where a rule of the layout changes.
const GAPS = [
  [560, 320],
  [560, 360],
  [560, 520],
  [560, 600],
  [559, 600],
  [600, 540],
  [699, 560],
  [700, 600],
  [1024, 500],
  [1280, 320],
  [1366, 320],
  [768, 320],
  [2560, 1440],
  [3440, 1440],
] as const
// Big windows keep the full text size in the game rooms.
const NO_SHRINK = new Set(['1920x1080', '1280x720', '1024x768', '768x1024'])
const MIN_FONT = 12.8
const MIN_TARGET = 24 // the WCAG 2.2 AA limit, in pixels
// The wide letters make the longest name that the form allows.
const WIDE = { ...ZED_ASIAN, name: 'Wwwwwwwwwwww' }
const ROUTES = [
  ['North', 'Tweet about', 'Just run', ...Array<string>(8).fill('Samoas')],
  ['East'],
  ['South'],
  ['West'],
]

interface Report {
  dialogueTop: number
  problems: string[]
  fonts: number
  fit: string
}

/** Runs in the page. It lists what is wrong with the screen now. */
function inspect(minTarget: number): Report {
  const root = document.documentElement
  const problems: string[] = []
  const view = { w: window.innerWidth, h: window.innerHeight }
  const seen = (e: Element) => {
    if (e.closest('.visually-hidden')) return null
    const r = e.getBoundingClientRect()
    const style = getComputedStyle(e)
    const hidden = style.visibility === 'hidden' || style.display === 'none'
    return hidden || r.width < 2 || r.height < 2 ? null : r
  }
  const over = root.scrollHeight - root.clientHeight
  if (over > 0) problems.push(`page scrolls down by ${over}px`)
  const side = root.scrollWidth - root.clientWidth
  if (side > 0) problems.push(`page scrolls sideways by ${side}px`)

  let fonts = 99
  for (const e of document.body.querySelectorAll('*')) {
    const own = [...e.childNodes].some(
      (n) => n.nodeType === 3 && n.textContent?.trim(),
    )
    if (!own || !seen(e)) continue
    fonts = Math.min(fonts, parseFloat(getComputedStyle(e).fontSize))
  }
  for (const e of document.body.querySelectorAll('*')) {
    // A box of 1px is a caption that only a screen reader reads.
    if (e.closest('.visually-hidden') || e.tagName === 'CANVAS') continue
    if (e.clientWidth < 2) continue
    const style = getComputedStyle(e)
    const clips = [style.overflowX, style.overflowY].some(
      (o) => o !== 'visible',
    )
    const more = e.scrollHeight > e.clientHeight + 1 ||
      e.scrollWidth > e.clientWidth + 1
    if (clips && more) {
      problems.push(`a box scrolls inside: ${e.tagName}.${e.className}`)
    }
  }
  for (const e of document.querySelectorAll('button, .option')) {
    const r = seen(e)
    const name = `${e.tagName}.${e.className}`.slice(0, 30)
    if (!r) continue
    if (r.height < minTarget - 0.5) {
      problems.push(`${name} is ${Math.round(r.height)}px high`)
    }
    if (r.left < -0.5 || r.top < -0.5 || r.right > view.w + 0.5 ||
        r.bottom > view.h + 0.5) {
      problems.push(`${name} is outside of the window`)
    }
  }
  // The text must never run under the "Next" button.
  const next = document.querySelector('.dialogue-next:not([hidden])')
  const line = document.querySelector('.dialogue-text')
  if (next && line) {
    const b = next.getBoundingClientRect()
    const range = document.createRange()
    range.selectNodeContents(line)
    for (const r of range.getClientRects()) {
      const hit = r.left < b.right && r.right > b.left &&
        r.top < b.bottom && r.bottom > b.top
      if (hit && r.width > 0) problems.push('text runs under "Next"')
    }
  }
  const game = document.querySelector('.hud:not([hidden])')
  const fit = game
    ? getComputedStyle(document.querySelector('.text')!)
        .getPropertyValue('--fit').trim() || '1'
    : ''
  const box = document.querySelector('.dialogue:not([hidden])')
  const dialogueTop = box ? box.getBoundingClientRect().top : -1
  return { dialogueTop, problems, fonts, fit }
}

test.describe.configure({ timeout: 240_000 })

const START = { width: 1280, height: 720 }
const frames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  )

/** Collects what is wrong, once for each screen, size and kind. */
function recorder(page: Page) {
  const found = new Map<string, string>()
  let smallest = 99
  const record = async (size: string, screen: string) => {
    const r = await page.evaluate(inspect, MIN_TARGET)
    smallest = Math.min(smallest, r.fonts)
    const add = (text: string) => {
      const key = `${size} ${screen} | ${text.replace(/\d+/g, 'N')}`
      if (!found.has(key)) found.set(key, `${size} ${screen}: ${text}`)
    }
    r.problems.forEach(add)
    if (r.fonts < MIN_FONT) add(`text of ${r.fonts}px is too small`)
    if (NO_SHRINK.has(size) && r.fit && r.fit !== '1') {
      add(`the text shrinks to ${r.fit}`)
    }
    return r
  }
  return { found, record, smallest: () => smallest }
}

/** Called on each screen. A bigger rank means more text on it. */
type Audit = (screen: string, rank: number) => Promise<void>

async function walk(page: Page, audit: Audit) {
  const room = async () =>
    ((await page.locator('.hud h2').textContent()) ?? '').slice(0, 9)
  for (;;) {
    const any = page.locator('.dialogue-next:visible, .choices button, .again')
    await any.first().waitFor()
    const where = await room()
    const next = page.locator('.dialogue-next')
    while (await next.isVisible()) {
      const head = await page.locator('.dialogue-portrait').isVisible()
      const text = await page.locator('.dialogue-text').textContent()
      const kind = head ? 'line with portrait' : 'line'
      await audit(`${where} ${kind}`, text?.length ?? 0)
      await next.click()
    }
    if (await page.locator('.again').isVisible()) {
      return audit('score card', 0)
    }
    const buttons = page.locator('.choices button')
    await buttons.first().waitFor()
    const all = await buttons.allInnerTexts()
    await audit(`${where} choices`, all.join('').length)
    if (all.length !== 1 || !all[0].includes('Cont')) return
    await choose(page, 'Continue')
  }
}

async function playRoute(page: Page, route: string[], audit: Audit) {
  await page.goto('./')
  await startForm(page)
  await fillForm(page, WIDE)
  await walk(page, audit)
  for (const text of route) {
    await choose(page, text)
    await walk(page, audit)
  }
  for (let i = 0; i < 6; i++) {
    const buttons = page.locator('.choices button')
    if (!(await buttons.count())) break
    const label = await buttons.last().innerText()
    await choose(page, label.replace(/^\d+\s*/, ''))
    await walk(page, audit)
  }
}

async function playStatic(page: Page, audit: Audit) {
  await open(page)
  await audit('title', 0)
  await page.getByRole('button', { name: 'How to play' }).click()
  await audit('title with help', 0)
  await startForm(page)
  await audit('form', 0)
  await page.getByRole('button', { name: 'Start' }).click()
  await audit('form with 5 errors', 0)
}

// Two sizes get the real path: each line is typed into the page, so the
// observer of ui/fit.ts runs. The other sizes resize the window instead.
const REAL = ['1280x720', '375x553']
for (const size of REAL) {
  test(`every line and choice fits at ${size}, one by one`, async ({
    page,
  }) => {
    const [width, height] = size.split('x').map(Number)
    await page.setViewportSize({ width, height })
    const { found, record, smallest } = recorder(page)
    const tops = new Map<string, number>()
    const audit: Audit = async (screen) => {
      const r = await record(size, screen)
      if (/^(The Heart|North: Ta)/.test(screen) && r.dialogueTop >= 0) {
        tops.set(`${screen} ${tops.size}`, r.dialogueTop)
      }
    }
    await playStatic(page, audit)
    for (const route of ROUTES) await playRoute(page, route, audit)
    console.log(`fit ${size}: smallest text ${smallest()}px`)
    expect([...found.values()]).toEqual([])
    if (size === '1280x720') {
      // On a wide window the dialogue box stays where it is.
      expect(new Set(tops.values()).size, JSON.stringify([...tops])).toBe(1)
    }
  })
}

const SWEEP = SIZES.map(([w, h]) => `${w}x${h}`)
  .concat(GAPS.map(([w, h]) => `${w}x${h}`))
  .filter((size) => !REAL.includes(size))
  .map((size) => size.split('x').map(Number))

/** Visits each distinct screen once, and resizes the window on it. */
function sweeper(page: Page) {
  const { found, record, smallest } = recorder(page)
  const best = new Map<string, number>()
  const audit: Audit = async (screen, rank) => {
    if (rank <= (best.get(screen) ?? -1)) return
    best.set(screen, rank)
    for (const [width, height] of SWEEP) {
      await page.setViewportSize({ width, height })
      await frames(page)
      await record(`${width}x${height}`, screen)
    }
    await page.setViewportSize(START)
  }
  return { audit, found, smallest }
}

test('the static screens fit at every size in between', async ({ page }) => {
  await page.setViewportSize(START)
  const { audit, found, smallest } = sweeper(page)
  await playStatic(page, audit)
  console.log(`fit static: smallest text ${smallest()}px`)
  expect([...found.values()]).toEqual([])
})

for (const route of ROUTES) {
  test(`the route ${route[0]} fits at every size in between`, async ({
    page,
  }) => {
    await page.setViewportSize(START)
    await open(page)
    const { audit, found, smallest } = sweeper(page)
    await playRoute(page, route, audit)
    console.log(`fit ${route[0]}: smallest text ${smallest()}px`)
    expect([...found.values()]).toEqual([])
  })
}

async function toCookies(page: Page, route: string[]) {
  await open(page)
  await startForm(page)
  await fillForm(page, WIDE)
  await settle(page)
  for (const text of route) {
    await choose(page, text)
    await settle(page)
  }
}

async function axeCheck(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const report = violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  )
  expect(report, report.join('\n')).toEqual([])
}

test('axe finds no problem in the fullest rooms at 320x568', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await toCookies(page, ['North', 'Tweet about', 'Just run'])
  await expect(page.locator('.choices button')).toHaveCount(11)
  await axeCheck(page)
  await page.goto('./')
  await toCookies(page, ['East'])
  await expect(page.locator('.hearts')).toBeVisible()
  await axeCheck(page)
})

test('the last cookie is reachable by scrolling at 320x256', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 256 })
  await toCookies(page, ['North', 'Tweet about', 'Just run'])
  const last = page.locator('.choices button').last()
  await last.scrollIntoViewIfNeeded()
  const box = await last.boundingBox()
  expect(box?.y).toBeGreaterThanOrEqual(0)
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(256)
})
