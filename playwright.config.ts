import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  expect: { timeout: 10_000 },
  use: {
    baseURL: 'http://127.0.0.1:5102',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'bun run dev',
    url: 'http://127.0.0.1:5102/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'ui',
      grepInvert: /@map/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'map',
      grep: /@map/,
      workers: 1,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
