/**
 * Vite Configuration
 *
 * - base is '/TextBaseGame/' because GitHub Pages serves the game at
 *   https://ismichaelhuang.github.io/TextBaseGame/.
 * - csp adds a Content-Security-Policy tag to the build. The dev server
 *   needs inline styles, so the tag is not there in development.
 * - test configures Vitest. The default environment is node. A UI test
 *   asks for jsdom with "// @vitest-environment jsdom" on line 1.
 *
 * @see https://vite.dev/config/
 */
import { defineConfig } from 'vitest/config'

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
  plugins: [csp],
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
