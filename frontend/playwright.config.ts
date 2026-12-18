// Transporter-Pro — configuration Playwright (T9)
// Chromium uniquement. Le webServer sert le build de production via
// tests/server.js (repli SPA + /api/* en 503 => serveur injoignable => démo).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: /smoke\.spec\.ts|comprehensive\.spec\.ts/,
  timeout: 180_000,
  expect: { timeout: 45_000 },
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4321',
    trace: 'retain-on-failure',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'chromium', use: {} },
  ],
  webServer: {
    // Le build a déjà été produit par la tâche ; on sert seulement le contenu.
    command: 'node tests/server.js',
    url: 'http://127.0.0.1:4321',
    timeout: 120_000,
    stdout: 'pipe',
  },
});
