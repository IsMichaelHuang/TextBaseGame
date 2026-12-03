/**
 * Vite Configuration
 *
 * - base is '/TextBaseGame/' because GitHub Pages serves the game at
 *   https://ismichaelhuang.github.io/TextBaseGame/.
 * - test configures Vitest. The default environment is node. A UI test
 *   asks for jsdom with "// @vitest-environment jsdom" on line 1.
 *
 * @see https://vite.dev/config/
 */
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/TextBaseGame/',
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
})
