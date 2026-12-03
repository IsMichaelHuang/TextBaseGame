// what: save the README picture, the link picture and the icon
// Usage: node scripts/preview.ts [url]   (needs a running server)
// Default url: http://localhost:5199/TextBaseGame/
// It plays to Count Taxcula and takes the picture when his first line
// is complete, with his portrait. It prints "ok" or what went wrong.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium, type Page } from '@playwright/test'

const url = process.argv[2] ?? 'http://localhost:5199/TextBaseGame/'
const save = (file: string, data: Buffer) => writeFileSync(file, data)

/** Draw a canvas into a new one with sharp pixels, return PNG bytes. */
async function crop(
  page: Page,
  from: string,
  box: { sx: number; sy: number; sw: number; sh: number },
  out: { w: number; h: number; dx: number; dy: number; dw: number; dh: number },
) {
  const data = await page.evaluate(
    ([from, box, out]) => {
      const src = document.querySelector<HTMLCanvasElement>(from)!
      const c = document.createElement('canvas')
      c.width = out.w
      c.height = out.h
      const g = c.getContext('2d')!
      g.imageSmoothingEnabled = false
      g.drawImage(src, box.sx, box.sy, box.sw, box.sh,
        out.dx, out.dy, out.dw, out.dh)
      return c.toDataURL('image/png').split(',')[1]
    },
    [from, box, out] as const,
  )
  return Buffer.from(data, 'base64')
}

async function main() {
  mkdirSync('docs/preview', { recursive: true })
  mkdirSync('public', { recursive: true })
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 900 },
      reducedMotion: 'no-preference',
    })
    await page.goto(url)
    await page.waitForSelector('.stage canvas')
    // The title scene is 320 by 180. Scale 3.75 fills the width and
    // gives 675 high. The cut of 1200 by 630 drops the bottom fence and
    // keeps the title letters whole.
    save('public/og.png', await crop(page, '.stage canvas',
      { sx: 0, sy: 0, sw: 320, sh: 180 },
      { w: 1200, h: 630, dx: 0, dy: 0, dw: 1200, dh: 675 }))

    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await page.getByLabel('First name').fill('Ann')
    await page.getByLabel('Ethnicity').fill('Asian')
    await page.getByRole('radio', { name: 'Female', exact: true }).check()
    await page.getByRole('radio', { name: 'Likable', exact: true }).check()
    await page.getByRole('button', { name: 'Start' }).click()

    const next = page.locator('.dialogue-next')
    const choice = (text: string) =>
      page.locator('.choices button', { hasText: text })
    for (let i = 0; i < 60 && !(await choice('North').isVisible()); i++) {
      if (await next.isVisible()) await next.click()
      else await page.waitForTimeout(100)
    }
    await page.waitForTimeout(400) // the lock of the choices
    await choice('North').click()
    // Press Next until his first line is complete.
    const line = page.locator('.dialogue-text')
    const done = async () =>
      (await line.textContent())?.startsWith('I vant to suck your blood.') &&
      (await page.locator('.untyped').textContent()) === ''
    for (let i = 0; i < 60 && !(await done()); i++) {
      const text = (await line.textContent()) ?? ''
      // Typing runs on its own on his line. Press Next on the one before.
      if (!text.startsWith('I vant') && (await next.isVisible())) {
        await next.click()
      } else await page.waitForTimeout(50)
    }
    if (!(await done())) throw new Error('no first line')
    const top = await page.locator('.hud').boundingBox()
    const box = await page.locator('.dialogue').boundingBox()
    if (!top || !box) throw new Error('page parts are missing')
    const heading = await page.locator('header.top').boundingBox()
    const y = heading?.y ?? top.y
    save('docs/preview/game.png', await page.screenshot({
      clip: { x: 0, y, width: 1200, height: box.y + box.height - y + 8 },
    }))

    // The icon: the head of Count Taxcula, from the sprite sheet.
    const sheet = new URL('sheet.html', url).href
    await page.goto(sheet)
    await page.evaluate(() => {
      const f = [...document.querySelectorAll('figure')]
        .find((x) => x.textContent === 'taxcula')!
      f.querySelector('canvas')!.id = 'taxcula'
    })
    save('public/favicon.png', await crop(page, '#taxcula',
      { sx: 14, sy: 0, sw: 32, sh: 32 },
      { w: 64, h: 64, dx: 0, dy: 0, dw: 64, dh: 64 }))
  } finally {
    await browser.close()
  }
}

main().then(
  () => console.log('ok'),
  (e: Error) => {
    console.log(`failed: ${e.message.split('\n')[0]}`)
    process.exit(1)
  },
)
