// Примеры для кнопки «Попробовать на примере» — в site/primer/.
// Шрифт — свободный PT Sans из site/fonts (его можно раздавать с сайта).
// Запуск: node scripts/make-primer.js

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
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
