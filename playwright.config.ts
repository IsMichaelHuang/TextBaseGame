import { defineConfig, devices } from '@playwright/test'

// Port 4174 keeps this server apart from the portfolio on 4173.
const url = 'http://localhost:4174/TextBaseGame/'

export default defineConfig({
  testDir: 'e2e',
  workers: process.env.CI ? 1 : undefined,
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npx vite preview --port 4174 --strictPort',
    url,
    reuseExistingServer: !process.env.CI,
  },
})
