// Автопроверка частей сайта без внешнего вида: памятка, подсказка формата, схема листа.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planBooklet, planSignatures, planMiniBook8 } from '../site/js/engine/layouts.js';
import { makeMemo } from '../site/js/memo.js';
import { adviseFormat } from '../site/js/advice.js';
import { firstSheetSvg, miniBookSvg, sheetTableHtml } from '../site/js/preview.js';

test('памятка брошюры: листы, переворот, проверка первого листа', () => {
  const memo = makeMemo({ plan: planBooklet(24), fileName: 'дневник.pdf' });
  assert.match(memo, /брошюра на скобе/);
  assert.match(memo, /6 листов А4, 12 сторон/);
  assert.match(memo, /переворот по КОРОТКОЙ стороне/);
  assert.match(memo, /лицо — слева стр\. 24, справа стр\. 1/);
  assert.match(memo, /оборот — слева стр\. 2, справа стр\. 23/);
  assert.match(memo, /в самой середине/);
});

test('памятка книги из тетрадей: перечислены все тетради', () => {
  const memo = makeMemo({ plan: planSignatures(100), paper: 'A4', flip: 'long', color: false });
  assert.match(memo, /книга из тетрадей/);
  assert.match(memo, /переворот по ДЛИННОЙ стороне, чёрно-белым/);
  assert.match(memo, /Тетрадь 1: листы 1–4 файла \(4 л\., 16 стр\.\)/);
  assert.match(memo, /Тетрадь 7: листы 23–25 файла \(3 л\., 12 стр\.\)/);
});

test('памятка книжки из листа: печать с одной стороны', () => {
  const memo = makeMemo({ plan: planMiniBook8(8) });
  assert.match(memo, /с одной стороны/);
  assert.match(memo, /красному пунктиру/);
});

test('памятка: пустые страницы упомянуты', () => {
  assert.match(makeMemo({ plan: planBooklet(22) }), /Добавлено пустых: 2 страницы/);
});

test('шаблоны книжки-малышки: все темы собираются, длинное название переносится', async () => {
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { PDFDocument } = await import('pdf-lib');
  const { THEMES, makeMiniBookTemplate } = await import('../site/js/engine/templates.js');
  const fonts = join(import.meta.dirname, '..', 'site', 'fonts');
  const fontBytes = readFileSync(join(fonts, 'PTSans-Regular.ttf'));
  const boldBytes = readFileSync(join(fonts, 'PTSans-Bold.ttf'));
  for (const key of Object.keys(THEMES)) {
    const bytes = await makeMiniBookTemplate({ fontBytes, boldBytes, theme: key, author: 'Иван, 3 «Б»' });
    assert.equal((await PDFDocument.load(bytes)).getPageCount(), 8, key);
  }
  const long = await makeMiniBookTemplate({ fontBytes, boldBytes, title: 'Очень длинное название книжки, которое не помещается в одну строку на обложке' });
  assert.equal((await PDFDocument.load(long)).getPageCount(), 8);
});

test('слова в нужной форме', async () => {
  const { plural, sheetsWord } = await import('../site/js/words.js');
  assert.equal(sheetsWord(1), '1 лист');
  assert.equal(sheetsWord(3), '3 листа');
  assert.equal(sheetsWord(11), '11 листов');
  assert.equal(sheetsWord(21), '21 лист');
  assert.equal(sheetsWord(25), '25 листов');
  assert.equal(plural(102, 'а', 'б', 'в'), '102 б');
});

test('подсказка формата: А5 на 100 страниц — А4, тетради как в ручной схеме, поле у корешка', () => {
  const a = adviseFormat({ wMm: 148, hMm: 210, pages: 100 });
  assert.equal(a.paper, 'A4');
  assert.equal(a.binding, 'signatures');
  assert.deepEqual(a.signatureSizes, [16, 16, 16, 16, 12, 12, 12]);
  assert.equal(a.sheets, 25);
  assert.ok(a.tips.some((t) => /3–5 мм у края/.test(t)));
  assert.ok(a.tips.some((t) => /12–15 мм/.test(t)));
});

test('подсказка формата: квадрат 200 — только А3; 300×300 — не помещается', () => {
  assert.equal(adviseFormat({ wMm: 200, hMm: 200, pages: 24 }).paper, 'A3');
  const big = adviseFormat({ wMm: 300, hMm: 300, pages: 24 });
  assert.equal(big.paper, null);
  assert.ok(big.tips.some((t) => /типографии/.test(t)));
});

test('подсказка формата: тонкая книжка — брошюра, некратно 4 — совет', () => {
  const a = adviseFormat({ wMm: 130, hMm: 200, pages: 30 });
  assert.equal(a.binding, 'booklet');
  assert.equal(a.totalPages, 32);
  assert.ok(a.tips.some((t) => /кратно 4/.test(t)));
  assert.ok(!a.tips.some((t) => /у края/.test(t)), 'формат 130×200 с запасом — без совета про край');
  assert.throws(() => adviseFormat({ wMm: 0, hMm: 200, pages: 10 }));
});

test('схема первого листа и книжки из листа', () => {
  const svg = firstSheetSvg(planBooklet(24));
  assert.match(svg, />24</);
  assert.match(svg, />1</);
  assert.match(svg, />23</);
  const mini = miniBookSvg(planMiniBook8(8));
  assert.match(mini, /rotate\(180/);
  assert.match(mini, /обложка/);
  const table = sheetTableHtml(planSignatures(100));
  assert.equal((table.match(/<tr>/g) || []).length, 26); // заголовок + 25 листов
});
