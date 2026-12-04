// @vitest-environment jsdom
// what: check that the built site works under /TextBaseGame/
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const BASE = '/TextBaseGame/'
const SITE = 'https://ismichaelhuang.github.io/TextBaseGame/'
const OG = SITE + 'og.png'
const DESCRIPTION =
  'A 16-bit satire about a very unfair job interview. Cross Hollywood, ' +
  'survive Count Taxcula and the Girl Scouts, and find out if you get ' +
  'the job.'

if (!existsSync('dist/index.html')) {
  throw new Error('dist/ is missing. Run `npm run build` first.')
}
const html = readFileSync('dist/index.html', 'utf8')
const doc = new DOMParser().parseFromString(html, 'text/html')
const meta = (attr: string, key: string) =>
  doc.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content')
const link = (rel: string) =>
  doc.querySelector(`link[rel="${rel}"]`)?.getAttribute('href')

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  )
}
const all = files('dist')
const text = all.filter((f) => /\.(html|css|js)$/.test(f))

// A PNG header holds the width and the height at bytes 16 and 20.
function size(file: string) {
  const b = readFileSync(`dist/${file}`)
  return [b.readUInt32BE(16), b.readUInt32BE(20)]
}

describe('dist/index.html', () => {
  it('starts every asset path with the base path', () => {
    const paths = Array.from(
      doc.querySelectorAll('script[src], link[href]'),
      (e) => e.getAttribute('src') ?? e.getAttribute('href')!,
    ).filter((p) => !p.startsWith('https://'))
    expect(paths.length).toBeGreaterThan(2)
    for (const p of paths) expect(p.startsWith(BASE)).toBe(true)
  })

  it('has the title, the language and the description', () => {
    expect(doc.title).toBe('Job Interview')
    expect(doc.documentElement.lang).toBe('en')
    expect(meta('name', 'description')).toBe(DESCRIPTION)
  })

  it('has single-line meta values', () => {
    for (const m of doc.querySelectorAll('meta[content]')) {
      expect(m.getAttribute('content')).not.toMatch(/\n|\s{2,}|^\s|\s$/)
    }
  })

  it('has the canonical link and the colors', () => {
    expect(link('canonical')).toBe(SITE)
    expect(meta('name', 'theme-color')).toBe('#1b1126')
    expect(meta('name', 'color-scheme')).toBe('dark')
  })

  it('has Open Graph and Twitter tags', () => {
    expect(meta('property', 'og:type')).toBe('website')
    expect(meta('property', 'og:title')).toBe('Job Interview')
    expect(meta('property', 'og:description')).toBe(DESCRIPTION)
    expect(meta('property', 'og:url')).toBe(SITE)
    expect(meta('property', 'og:image')).toBe(OG)
    expect(meta('property', 'og:image:width')).toBe('1200')
    expect(meta('property', 'og:image:height')).toBe('630')
    expect(meta('property', 'og:image:alt')).toBeTruthy()
    expect(meta('name', 'twitter:card')).toBe('summary_large_image')
    expect(meta('name', 'twitter:title')).toBe('Job Interview')
    expect(meta('name', 'twitter:description')).toBe(DESCRIPTION)
    expect(meta('name', 'twitter:image')).toBe(OG)
  })

  it('links the icon under the base path', () => {
    expect(link('icon')).toBe(BASE + 'favicon.png')
  })

  it('has the Content-Security-Policy tag', () => {
    const csp = meta('http-equiv', 'Content-Security-Policy')
    expect(csp).toContain("default-src 'self'")
  })
})

describe('dist/', () => {
  it('has no sheet.html', () => {
    expect(existsSync('dist/sheet.html')).toBe(false)
  })

  it('keeps each font path inside the base path', () => {
    const css = text.filter((f) => f.endsWith('.css'))
    const urls = css.flatMap((f) =>
      [...readFileSync(f, 'utf8').matchAll(/url\(([^)]+)\)/g)].map((m) =>
        m[1].replace(/["']/g, ''),
      ),
    )
    expect(urls.length).toBeGreaterThan(0)
    for (const u of urls) expect(u.startsWith(BASE)).toBe(true)
    for (const u of urls) {
      expect(existsSync('dist/' + u.slice(BASE.length))).toBe(true)
    }
  })

  it('has the picture and the icon with the right sizes', () => {
    expect(size('og.png')).toEqual([1200, 630])
    expect(size('favicon.png')).toEqual([64, 64])
  })

  it('has no request code and no link to another site', () => {
    expect(text.length).toBeGreaterThan(2)
    for (const f of text) {
      const body = readFileSync(f, 'utf8')
      // The head holds the canonical and the preview links.
      const src = body.replace(/<head>[\s\S]*<\/head>/, '')
      expect(src, f).not.toContain('fetch(')
      expect(src, f).not.toMatch(/https?:\/\/(?!www\.w3\.org)/)
    }
  })
})
