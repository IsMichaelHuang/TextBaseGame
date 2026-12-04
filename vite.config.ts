/**
 * Vite Configuration
 *
 * - base is '/TextBaseGame/' because GitHub Pages serves the game at
 *   https://ismichaelhuang.github.io/TextBaseGame/.
 * - csp adds a Content-Security-Policy tag to the build. The dev server
 *   needs inline styles, so the tag is not there in development.
 * - singleLineMeta joins meta content values that index.html wraps
 *   across lines, so link previews never show stray whitespace.
 * - modulePreload.polyfill is off. The polyfill calls fetch(), and the
 *   game must contain no request code. Current browsers do not need it.
 * - test configures Vitest. The default environment is node. A UI test
 *   asks for jsdom with "// @vitest-environment jsdom" on line 1.
 *
 * @see https://vite.dev/config/
 */
import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'

const singleLineMeta: Plugin = {
  name: 'single-line-meta',
  transformIndexHtml: (html) =>
    html.replace(
      /(<meta\b[^>]*?\bcontent=")([^"]*)"/g,
      (_m, head: string, value: string) =>
        `${head}${value.replace(/\s+/g, ' ').trim()}"`,
    ),
}

const csp = {
  name: 'csp',
  apply: 'build' as const,
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: "default-src 'self'; base-uri 'none'; form-action 'none'",
      },
      injectTo: 'head-prepend' as const,
    },
  ],
}

export default defineConfig({
  base: '/TextBaseGame/',
  plugins: [csp, singleLineMeta],
  build: { modulePreload: { polyfill: false } },
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
