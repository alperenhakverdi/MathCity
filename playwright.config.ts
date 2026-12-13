import { defineConfig } from '@playwright/test'

const baseURL = 'http://localhost:4173'
export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: true,
  retries: 0,
  workers: 1,
  webServer: { command: 'npm run preview', url: baseURL, reuseExistingServer: false },
  use: { browserName: 'chromium', baseURL, serviceWorkers: 'block', screenshot: 'only-on-failure' },
})
