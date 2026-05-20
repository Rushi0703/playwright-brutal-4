import { defineConfig } from '@playwright/test';

export default defineConfig({
  timeout: 25000,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    screenshot: 'on',          // screenshot on every test (pass OR fail)
    trace: 'retain-on-failure',
  },
});
