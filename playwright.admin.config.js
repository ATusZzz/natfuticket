import { defineConfig } from '@playwright/test';
import base from './playwright.config.js';

export default defineConfig({
  ...base,
  use: { ...base.use, baseURL: 'http://127.0.0.1:5183' },
  webServer: {
    ...base.webServer,
    command: 'npm run dev -- --port 5183',
    url: 'http://127.0.0.1:5183',
    reuseExistingServer: false,
  },
});
