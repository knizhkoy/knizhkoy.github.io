// Пустой дневник практики А5 (16 страниц) для статьи site/stati/dnevnik-praktiki-knizhkoy/:
//   dnevnik-praktiki-a5.pdf             — страницы по порядку;
//   dnevnik-praktiki-a5-dlya-pechati.pdf — уже разложен брошюрой на 4 листа А4;
//   dnevnik-praktiki-a5.webp            — картинка четырёх страниц (только если передан адрес сервера).
// Состав — как в бланках колледжей и вузов: титул, сведения, задание, записи по дням, выводы, отзыв, оценка.
// Запуск: node scripts/serve.js 8799 site   (в другом окне)
//         node scripts/make-dnevnik.mjs http://127.0.0.1:8799
import { readFileSync, writeFileSync } from 'node:fs';
import { rgb } from 'pdf-lib';
import { MM, createDocWithFont, composeSpreads } from '../site/js/engine/compose.js';
import { planBooklet } from '../site/js/engine/layouts.js';

const DIR = 'site/stati/dnevnik-praktiki-knizhkoy/';
const NAME = 'dnevnik-praktiki-a5';
const { doc, font, bold } = await createDocWithFont(readFileSync('site/fonts/PTSans-Regular.ttf'), readFileSync('site/fonts/PTSans-Bold.ttf'));
doc.setTitle('Дневник практики, бланк А5');
doc.setCreator('Книжкой');

const W = 148 * MM;
const H = 210 * MM;
const M = 13 * MM; // поле: место под сгиб и под то, что принтер не допечатывает
const L = M;
const R = W - M;
const ink = rgb(0.1, 0.1, 0.1);
const rule = rgb(0.5, 0.5, 0.5);
const STEP = 8 * MM; // высота строки для письма от руки

let p;
let y;
const newPage = (heading) => {
  p = doc.addPage([W, H]);
  const n = doc.getPageCount();
  if (n > 1) center(String(n), 7 * MM, 9, font, rule);
  y = H - M;
  if (heading) {
    y -= 13;
    center(heading, y, 13, bold);
    y -= 5 * MM;
  }
};
function center(text, at, size, f = font, color = ink) {
  p.drawText(text, { x: (W - f.widthOfTextAtSize(text, size)) / 2, y: at, size, font: f, color });
}
const hline = (x1, x2, at, t = 0.6) => p.drawLine({ start: { x: x1, y: at }, end: { x: x2, y: at }, thickness: t, color: rule });
/** «Подпись: ________» в строку; extra — сколько ещё пустых строк под ней. */
function field(label, { extra = 0, x1 = L, x2 = R, down = true } = {}) {
  if (down) y -= STEP;
  p.drawText(label, { x: x1, y, size: 10.5, font, color: ink });
  hline(x1 + (label ? font.widthOfTextAtSize(label, 10.5) + 5 : 0), x2, y - 2);
  for (let i = 0; i < extra; i++) {
    y -= STEP;
    hline(x1, x2, y - 2);
  }
}
const rules = (until) => {
  while (y - STEP > until) {
    y -= STEP;
    hline(L, R, y - 2);
  }
};
/** Дата и подпись внизу блока. */
const sign = (who) => {
  field(who);
  y -= STEP;
  field('Дата', { x2: L + 45 * MM, down: false });
  field('Подпись', { x1: L + 55 * MM, down: false });
};

// 1. Титул
newPage();
y = H - M - 4 * MM;
hline(L, R, y);
center('(учебное заведение)', y - 10, 8, font, rule);
y = H * 0.66;
center('ДНЕВНИК', y, 26, bold);
y -= 24;
center('прохождения практики', y, 14);
y -= 12 * MM;
hline(L + 12 * MM, R - 12 * MM, y);
center('(вид практики: учебная, производственная, преддипломная)', y - 10, 8, font, rule);
y -= 10 * MM;
field('Студент', { extra: 1 });
field('Специальность', { extra: 1 });
y -= STEP;
field('Курс', { x2: L + 45 * MM, down: false });
field('Группа', { x1: L + 55 * MM, down: false });
center('20___ год', M, 11);

// 2. Сведения и инструктаж
newPage('Сведения о практике');
field('Место практики', { extra: 2 });
y -= STEP;
field('Начало', { x2: L + 56 * MM, down: false });
field('Конец', { x1: L + 64 * MM, down: false });
field('Руководитель от учебного заведения', { extra: 1 });
field('Руководитель от организации', { extra: 1 });
field('Должность, телефон', { extra: 1 });
y -= 15 * MM;
center('Инструктаж по технике безопасности', y, 11.5, bold);
y -= 2 * MM;
field('Провёл');
y -= STEP;
field('Дата', { x2: L + 45 * MM, down: false });
field('Подпись', { x1: L + 55 * MM, down: false });
field('Прослушал, подпись студента');

// 3. Задание
newPage('Задание на практику');
rules(M + 24 * MM);
sign('Руководитель');

// 4–13. Записи: по три дня на странице — 30 дней
const COL = [L, L + 22 * MM, R - 25 * MM, R];
for (let k = 0; k < 10; k++) {
  newPage('Записи о работе');
  const top = y;
  const head = 8 * MM;
  const bottom = M + 4 * MM;
  const row = (top - head - bottom) / 3;
  ['Дата', 'Что сделано', 'Подпись'].forEach((t, i) => {
    const w = COL[i + 1] - COL[i];
    p.drawText(t, { x: COL[i] + (w - bold.widthOfTextAtSize(t, 10)) / 2, y: top - head + 7, size: 10, font: bold, color: ink });
  });
  for (const at of [top, top - head, top - head - row, top - head - 2 * row, bottom]) hline(L, R, at, 0.9);
  for (const x of COL) p.drawLine({ start: { x, y: top }, end: { x, y: bottom }, thickness: 0.9, color: rule });
  for (let d = 0; d < 3; d++) {
    const from = top - head - d * row;
    for (let s = 1; s * STEP < row - 3; s++) hline(COL[1] + 4, COL[2] - 4, from - s * STEP, 0.35);
  }
}

// 14. Выводы, 15. Отзыв, 16. Оценка
newPage('Выводы студента');
rules(M + 16 * MM);
y -= STEP;
field('Дата', { x2: L + 45 * MM, down: false });
field('Подпись', { x1: L + 55 * MM, down: false });

newPage('Отзыв руководителя от организации');
rules(M + 30 * MM);
sign('Руководитель');
p.drawText('М. П.', { x: L, y: M + 2 * MM, size: 10, font, color: rule });

newPage('Заключение руководителя от учебного заведения');
rules(H * 0.42);
field('Оценка');
sign('Руководитель');

if (doc.getPageCount() !== 16) throw new Error(`страниц ${doc.getPageCount()}, а нужно 16`);
const bytes = await doc.save();
writeFileSync(`${DIR}${NAME}.pdf`, bytes);
const print = await composeSpreads(bytes, planBooklet(16), { paper: 'A4', flip: 'short' });
writeFileSync(`${DIR}${NAME}-dlya-pechati.pdf`, print.bytes);
console.log(`  ${NAME}.pdf — ${Math.round(bytes.length / 1024)} КБ; для печати — ${Math.round(print.bytes.length / 1024)} КБ`);

if (process.argv[2]) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage();
  await page.route(/mc\.yandex/, (r) => r.abort());
  await page.goto(`${process.argv[2]}/stati/dnevnik-praktiki-knizhkoy/`);
  const data = await page.evaluate(async (file) => {
    const lib = await import('/vendor/pdfjs/pdf.min.mjs');
    lib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
    const pdf = await lib.getDocument({ url: file, wasmUrl: '/vendor/pdfjs/wasm/' }).promise;
    const out = Object.assign(document.createElement('canvas'), { width: 1300, height: 468 });
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#f5f4ef';
    ctx.fillRect(0, 0, out.width, out.height);
    for (const [i, n] of [1, 2, 4, 15].entries()) {
      const pg = await pdf.getPage(n);
      const viewport = pg.getViewport({ scale: 300 / pg.getViewport({ scale: 1 }).width });
      const c = Object.assign(document.createElement('canvas'), { width: 300, height: Math.round(viewport.height) });
      await pg.render({ canvas: c, canvasContext: c.getContext('2d'), viewport }).promise;
      const x = 20 + i * 320;
      ctx.drawImage(c, x, 20);
      ctx.strokeRect(x, 20, 300, c.height);
    }
    return out.toDataURL('image/webp', 0.85).split(',')[1];
  }, `${NAME}.pdf`);
  await browser.close();
  writeFileSync(`${DIR}${NAME}.webp`, Buffer.from(data, 'base64'));
  console.log(`  ${NAME}.webp — ${Math.round((data.length * 0.75) / 1024)} КБ`);
}
