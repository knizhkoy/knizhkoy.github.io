// Новые страницы в настоящем браузере: node glaza.mjs <папка сайта> <куда снимки> <папка> <папка>…
// Любая попытка выйти в сеть, ошибка скрипта, пропавший файл, вылезший край – строка «ОШИБКА». Код выхода 1.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [K, SNIMKI, ...papki] = process.argv.slice(2);
const pw = createRequire(path.join(K, 'package.json'))('@playwright/test');
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pdf': 'application/pdf', '.webmanifest': 'application/json' };
const SITE = path.resolve(K, 'site'), PDF = path.resolve(K, '..', 'knizhkoy-pdf');
const srv = http.createServer((q, s) => {
  const put = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const [koren, ost] = put.startsWith('/pdf/') ? [PDF, put.slice(5)] : [SITE, put.slice(1)];
  let f = path.resolve(koren, ost);
  if (put.endsWith('/')) f = path.join(f, 'index.html');
  if ((f !== koren && !f.startsWith(koren + path.sep)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.statusCode = 404; return s.end(); }
  s.setHeader('content-type', T[path.extname(f)] ?? 'application/octet-stream');
  s.end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const ADRES = `http://127.0.0.1:${srv.address().port}`;
const plohie = new Set();
const plohoe = (p, x) => plohie.add(`${p}: ${x}`);
fs.mkdirSync(SNIMKI, { recursive: true });

const b = await pw.chromium.launch();
for (const pp of papki) for (const w of [320, 390, 1280]) {
  const novaya = !pp.startsWith('='), p = pp.replace('=', '');
  const c = await b.newContext({ viewport: { width: w, height: 850 }, serviceWorkers: 'block', acceptDownloads: true });
  await c.addInitScript(() => localStorage.setItem('knizhkoy-cookie', 'no')); // без счётчика: чужих адресов быть не должно совсем
  await c.route((u) => u.origin !== ADRES && !['data:', 'blob:'].includes(u.protocol), (r) => { plohoe(p, `просится наружу: ${r.request().url().slice(0, 90)}`); return r.abort(); });
  const s = await c.newPage();
  s.setDefaultTimeout(8000);
  s.on('pageerror', (e) => plohoe(p, `ошибка скрипта: ${e.message.slice(0, 160)}`));
  s.on('console', (m) => { if (m.type() === 'error') plohoe(p, `в консоли: ${m.text().slice(0, 160)}`); });
  s.on('response', (r) => { if (r.status() >= 400) plohoe(p, `нет файла ${new URL(r.url()).pathname}`); });
  s.on('popup', () => plohoe(p, 'открывает новое окно'));
  s.on('dialog', (d) => d.dismiss().catch(() => {}));
  try {
    const url = `${ADRES}/shablony/${p}/`;
    await s.goto(url);
    const gotovo = !novaya || await s.waitForSelector('[data-gotovo="1"]', { state: 'attached' }).catch(() => null);
    if (!gotovo) plohoe(p, 'нет отметки data-gotovo: скрипт не доработал до конца');
    const shire = () => s.evaluate(() => {
      const W = document.documentElement.clientWidth, o = document.documentElement.scrollWidth - W;
      return o > 1 ? `${o} точек: ${[...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > W + 1).slice(-1).map((e) => `${e.tagName}.${e.className} «${(e.textContent || '').trim().slice(0, 40)}»`)}` : '';
    });
    const x = await shire(); if (x) plohoe(p, `шире экрана ${w} на ${x}`);
    await s.screenshot({ path: path.join(SNIMKI, `${p}-${w}.png`), fullPage: true });
    // Каждую видимую кнопку страницы нажать: ничего не должно упасть, уйти в сеть или увести со страницы
    const knopki = s.locator('main button:visible:not([data-share])');
    for (let i = 0, n = novaya && w === 390 ? Math.min(await knopki.count(), 40) : 0; i < n; i++) {
      await knopki.nth(i).click({ timeout: 1000 }).catch(() => {});
      if (new URL(s.url()).pathname !== `/shablony/${p}/`) { plohoe(p, 'кнопка уводит на другую страницу'); break; }
    }
    await s.waitForTimeout(400);
    const y = await shire(); if (y) plohoe(p, `после нажатия кнопок шире экрана ${w} на ${y}`);
    const musor = await s.evaluate(() => (document.querySelector('main')?.innerText.match(/\bundefined\b|\bNaN\b|\[object/) || [])[0]);
    if (musor) plohoe(p, `на экране «${musor}»`);
  } catch (e) { plohoe(p, `не открылась: ${e.message.split('\n')[0].slice(0, 160)}`); }
  await c.close();
}
await b.close();
srv.close();
for (const x of plohie) console.log('ОШИБКА  ', x);
console.log(`браузер: страниц ${papki.length}, ошибок ${plohie.size}`);
process.exit(plohie.size ? 1 : 0);
