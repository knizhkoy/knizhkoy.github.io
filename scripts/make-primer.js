// Примеры для кнопки «Попробовать на примере» — в site/primer/.
// Шрифт — свободный PT Sans из site/fonts (его можно раздавать с сайта).
// Запуск: node scripts/make-primer.js

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument, rgb } from 'pdf-lib';
import { MINIBOOK_PAGE_MM } from '../site/js/engine/templates.js';
import { makeNumberedPages } from './numbered-pages.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'site', 'primer');
mkdirSync(OUT, { recursive: true });
const fontBytes = readFileSync(join(ROOT, 'site', 'fonts', 'PTSans-Regular.ttf'));

const [mw, mh] = MINIBOOK_PAGE_MM;
// Столько же страниц, сколько в анимации «Как это получится» на той же странице.
const files = [
  ['primer-knizhka.pdf', { count: 8, wMm: mw, hMm: mh, title: 'Пример книжки', labels: { 1: 'ОБЛОЖКА', 8: 'КОНЕЦ' } }],
  ['primer-broshyura.pdf', { count: 8, wMm: 210, hMm: 297, title: 'Пример: документ А4 на 8 страниц', labels: { 1: 'ОБЛОЖКА', 8: 'ЗАДНЯЯ ОБЛОЖКА' } }],
  ['primer-kniga.pdf', { count: 24, wMm: 140, hMm: 210, title: 'Пример книги 140×210 мм', labels: { 1: 'ТИТУЛ' } }],
];
for (const [name, opts] of files) {
  writeFileSync(join(OUT, name), await makeNumberedPages({ fontBytes, ...opts }));
  console.log(`  site/primer/${name}`);
}

// Плакат: горы и палатка — рисунок линиями, чёткий в любом размере.
const doc = await PDFDocument.create();
const page = doc.addPage([300, 400]);
const color = (hex) => rgb(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
const shape = (path, hex) => page.drawSvgPath(path, { x: 0, y: 400, color: color(hex) });
shape('M0 0 H300 V400 H0 Z', '#e2f3fc');
page.drawCircle({ x: 218, y: 310, size: 36, color: color('#ffd200') });
shape('M0 270 L90 140 L170 250 L230 180 L300 270 V400 H0 Z', '#009fe3');
shape('M66 175 L90 140 L112 170 L98 180 L88 168 L78 182 Z', '#ffffff');
shape('M0 320 Q80 260 170 315 T300 305 V400 H0 Z', '#2b6a50');
shape('M105 365 L155 280 L205 365 Z', '#e5007d');
shape('M140 365 L155 318 L170 365 Z', '#121212');
writeFileSync(join(OUT, 'primer-plakat.pdf'), await doc.save());
console.log('  site/primer/primer-plakat.pdf');
