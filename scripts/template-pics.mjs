// Картинки листов для каталога шаблонов (site/shablony/*.webp) — из самих PDF, чтобы в каталоге
// было видно ровно то, что напечатается. Запускать после make-templates.js:
//   node scripts/serve.js 8799 site   (в другом окне)
//   node scripts/template-pics.mjs http://127.0.0.1:8799
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { THEMES } from '../site/js/engine/templates.js';

const base = process.argv[2] || 'http://127.0.0.1:8765';
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
await page.route(/mc\.yandex/, (r) => r.abort());
await page.goto(`${base}/shablony/`);
for (const { file } of Object.values(THEMES)) {
  const data = await page.evaluate(async (name) => {
    const lib = await import('/vendor/pdfjs/pdf.min.mjs');
    lib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
    const doc = await lib.getDocument({ url: name, wasmUrl: '/vendor/pdfjs/wasm/' }).promise;
    const p = await doc.getPage(1);
    const viewport = p.getViewport({ scale: 640 / p.getViewport({ scale: 1 }).width });
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 453;
    await p.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
    // Линии на листе бледные (их обводит ребёнок) — в маленькой картинке делаем темнее.
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 2; i++) ctx.drawImage(canvas, 0, 0);
    return canvas.toDataURL('image/webp', 0.85).split(',')[1];
  }, file);
  const bytes = Buffer.from(data, 'base64');
  writeFileSync(`site/shablony/${file.replace('.pdf', '.webp')}`, bytes);
  console.log(`  ${file.replace('.pdf', '.webp')} — ${Math.round(bytes.length / 1024)} КБ`);
}
await browser.close();
