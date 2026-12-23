// Рисунки для валентинки по ссылке: прозрачные webp 600 × 600 и маленькие 128 × 128 для выбора → site/valentinka/,
// и картинка для списка шаблонов → site/shablony/valentinka-onlayn/.
// Имена и порядок — в site/js/engine/valentinka.js. Запуск: node scripts/make-valentinka-onlayn.mjs [имя …] (нужен Edge).
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { GEROI } from '../site/js/engine/valentinka.js';
import { vpisat } from './lib/kontury.mjs';
import { E, G, VESHCHI } from './lib/valentinki.mjs';
import { KONVERT } from './make-og.mjs';

const KUDA = 'site/valentinka/';
const tolko = process.argv.slice(2);
mkdirSync(KUDA, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
let kb = 0;
async function snyat(file, bok, q, html) {
  await page.setViewportSize({ width: bok, height: bok });
  await page.setContent(`<style>body{margin:0}</style>${html}`);
  const png = (await page.screenshot({ omitBackground: true })).toString('base64');
  const webp = await page.evaluate(async ([b64, kach]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', kach).split(',')[1];
  }, [png, q]);
  const bytes = Buffer.from(webp, 'base64');
  writeFileSync(file, bytes);
  kb += bytes.length / 1024;
}
for (const [imya] of GEROI) {
  if (tolko.length && !tolko.includes(imya)) continue;
  const fig = G[imya] ?? VESHCHI[imya] ?? E[imya];
  for (const [bok, hvost, q] of [[600, '', 0.86], [128, '-mini', 0.8]]) await snyat(`${KUDA}${imya}${hvost}.webp`, bok, q, `<svg width="${bok}" height="${bok}" viewBox="0 0 100 100" style="display:block">${vpisat(fig, 1, 1, 98, 98, 'cvet', 0.75)}</svg>`);
}
if (!tolko.length) await snyat('site/shablony/valentinka-onlayn/valentinka-onlayn.webp', 320, 0.86, `<body style="background:#fff"><svg width="320" height="320" viewBox="0 0 100 100" style="position:absolute"><g transform="rotate(-5 50 50)"><rect x="22" y="6" width="56" height="70" rx="3" fill="#ffd6e0" stroke="#121212" stroke-width="1.2"/>${vpisat(G.kotik, 27, 9, 46, 44, 'cvet', 0.7)}</g></svg>${KONVERT(270, 'position:absolute;left:27px;top:126px')}`);
await browser.close();
console.log('рисунков', tolko.length || GEROI.length, Math.round(kb), 'КБ');
