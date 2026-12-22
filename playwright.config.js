import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  workers: 1,
  fullyParallel: false,
  reporter: 'list',
  use: {
    // Keep E2E isolated from the normal Vite development server (5173).
    baseURL: 'http://127.0.0.1:5180',
    viewport: { width: 1440, height: 1000 },
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --port 5180',
    env: { VITE_TURNSTILE_SITE_KEY: '1x00000000000000000000AA' },
    url: 'http://127.0.0.1:5180',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
