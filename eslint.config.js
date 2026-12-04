import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const html = ['innerHTML', 'outerHTML', 'insertAdjacentHTML']
const browserOnly = [
  'document',
  'window',
  'localStorage',
  'setTimeout',
  'setInterval',
  'requestAnimationFrame',
]

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2020, globals: globals.browser },
    rules: {
      'no-restricted-properties': [
        'error',
        ...html.map((property) => ({
          property,
          message: 'Use textContent. Never write HTML.',
        })),
      ],
    },
  },
  {
    // The story, the pure art code and the effects never touch the browser.
    files: ['src/story/**/*.ts', 'src/art/**/*.ts', 'src/fx/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...browserOnly.map((name) => ({
          name,
          message: 'Story, art and fx code has no browser code.',
        })),
      ],
    },
  },
  {
    files: ['scripts/**/*.ts', 'e2e/**/*.ts', '*.config.ts'],
    languageOptions: { globals: globals.node },
  },
])
