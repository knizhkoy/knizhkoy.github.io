// Проверка сайта в настоящем браузере (Playwright) — папка e2e/.
// Локально: npm run e2e (браузер — установленный на компьютере Edge, ничего не скачивается).
// На GitHub — перед каждой выкладкой, в Chromium и WebKit (движок Safari, как на iPhone).
import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env.CI;
const PORT = process.env.PORT || 8765; // занят другой программой — задайте свой

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  fullyParallel: true,
  retries: CI ? 1 : 0,
  reporter: CI ? [['list'], ['github']] : 'list', // github — причина сбоя видна в отчёте без входа
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    acceptDownloads: true,
  },
  webServer: {
    command: `node scripts/serve.js ${PORT} site`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !CI,
  },
  projects: CI
    ? [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'webkit', use: { ...devices['Desktop Safari'] } },
        { name: 'iphone', use: { ...devices['iPhone 13'] } },
      ]
    : [{ name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } }],
});
