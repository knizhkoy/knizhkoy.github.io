// Значки сайта (site/icons) и картинка для превью ссылок (site/og.png) — из scripts/icon.html
// и scripts/og-image.html, Edge без окна (Playwright). Запуск: node scripts/render-images.mjs
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
const icon = pathToFileURL(resolve('scripts/icon.html')).href;
for (const [file, size, pad] of [
  ['site/icons/icon-512.png', 512, 0.16],
  ['site/icons/icon-192.png', 192, 0.16],
  ['site/icons/apple-touch-icon.png', 180, 0.14],
  ['site/icons/icon-maskable-512.png', 512, 0.26],
]) {
  await page.setViewportSize({ width: size, height: size });
  await page.goto(`${icon}?pad=${pad}`);
  await page.screenshot({ path: file });
  console.log('  ' + file);
}
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(pathToFileURL(resolve('scripts/og-image.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: 'site/og.png' });
console.log('  site/og.png');
await browser.close();
