// Файлы для трёх заданий-проверок этапа 1 — в папку out/.
// Запуск: npm run make-test-files
//
// Шрифт Arial берётся из Windows — только для местных тестовых файлов.
// На сайте для надписей будет свободный шрифт с кириллицей.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument } from 'pdf-lib';
import { planBooklet, planSignatures, planMiniBook8, formatSheetTable } from '../site/js/engine/layouts.js';
import { MM, composeSpreads, composeMiniBook8, composeDuplexTestSheet } from '../site/js/engine/compose.js';
import { makeMiniBookTemplate, MINIBOOK_PAGE_MM } from '../site/js/engine/templates.js';
import { makeNumberedPages } from './numbered-pages.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out');
const FONT = 'C:\\Windows\\Fonts\\arial.ttf';
// Необязательная сверка с настоящей книгой: путь к PDF книги и к файлу, который уже напечатали.
const VINNI = process.env.KNIZHKOY_CHECK_BOOK || '';
const VINNI_PRINTED = process.env.KNIZHKOY_CHECK_PRINTED || '';

mkdirSync(OUT, { recursive: true });
const fontBytes = readFileSync(FONT);
function save(name, bytes) {
  writeFileSync(join(OUT, name), bytes);
  console.log(`  ${name}`);
}
const mm = (pt) => Math.round((pt / MM) * 10) / 10;

console.log('0. Пробный лист двусторонней печати');
save('0_пробный_лист_двусторонней_печати.pdf', await composeDuplexTestSheet({ fontBytes }));

console.log('1. Школа: книжка-малышка из одного листа');
const [mw, mh] = MINIBOOK_PAGE_MM;
const mini = await makeNumberedPages({
  fontBytes, count: 8, wMm: mw, hMm: mh, title: 'Книжкой: проверка',
  labels: { 1: 'ОБЛОЖКА', 8: 'ЗАДНЯЯ ОБЛОЖКА' },
});
save('1_книжка-малышка_проверка.pdf', (await composeMiniBook8(mini, planMiniBook8(8))).bytes);
const tpl = await makeMiniBookTemplate({ fontBytes });
save('1_книжка-малышка_пустой_шаблон.pdf', (await composeMiniBook8(tpl, planMiniBook8(8))).bytes);

console.log('2. Студент: брошюра на 24 страницы А5 (на листах А4)');
const brochure = await makeNumberedPages({
  fontBytes, count: 24, wMm: 148, hMm: 210, title: 'Книжкой: проверка брошюры',
  labels: { 1: 'ОБЛОЖКА', 24: 'ЗАДНЯЯ ОБЛОЖКА' },
});
const bplan = planBooklet(24);
save('2_брошюра_24_стр_двусторонняя.pdf', (await composeSpreads(brochure, bplan)).bytes);
save('2_брошюра_24_стр_только_лица.pdf', (await composeSpreads(brochure, bplan, { faces: 'front' })).bytes);
save('2_брошюра_24_стр_только_обороты.pdf', (await composeSpreads(brochure, bplan, { faces: 'back' })).bytes);
writeFileSync(join(OUT, '2_брошюра_схема_листов.txt'), formatSheetTable(bplan) + '\n', 'utf8');

console.log('3. Дизайнер: настоящая книга тетрадями');
if (!VINNI || !existsSync(VINNI)) {
  console.log('  книга не задана (KNIZHKOY_CHECK_BOOK) — пропускаю');
} else {
  const vinniBytes = readFileSync(VINNI);
  const vsrc = await PDFDocument.load(vinniBytes);
  const vpages = vsrc.getPages();
  const first = vpages[0];
  const mb = first.getMediaBox();
  const tb = first.getTrimBox();
  console.log(`  исходник: ${vpages.length} стр., MediaBox ${mm(mb.width)}×${mm(mb.height)} мм, TrimBox ${mm(tb.width)}×${mm(tb.height)} мм, поворот ${first.getRotation().angle}°`);
  const vplan = planSignatures(vpages.length);
  console.log(`  тетради: ${vplan.signatureSizes.join(' ')} → листов ${vplan.sheetCount}, сторон ${vplan.sheetCount * 2}`);
  const { bytes, info } = await composeSpreads(vinniBytes, vplan);
  save('3_книга_тетради.pdf', bytes);
  writeFileSync(join(OUT, '3_книга_схема_листов.txt'), formatSheetTable(vplan) + '\n', 'utf8');
  console.log(`  масштаб ${info.scale}; предупреждения: ${info.warnings.length ? info.warnings.join(' | ') : 'нет'}`);
  if (VINNI_PRINTED && existsSync(VINNI_PRINTED)) {
    const printed = await PDFDocument.load(readFileSync(VINNI_PRINTED));
    const ours = await PDFDocument.load(bytes);
    const pp = printed.getPages();
    const op = ours.getPages();
    console.log(`  напечатанный файл:          ${pp.length} сторон, лист ${mm(pp[0].getWidth())}×${mm(pp[0].getHeight())} мм`);
    console.log(`  наш файл:                   ${op.length} сторон, лист ${mm(op[0].getWidth())}×${mm(op[0].getHeight())} мм`);
  }
}
console.log(`Готово: ${OUT}`);
