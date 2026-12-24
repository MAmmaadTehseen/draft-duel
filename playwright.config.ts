import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5105',
    channel: 'chrome', // uses the installed Chrome, so there is no browser download
    viewport: { width: 1920, height: 1080 },
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:5105',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
