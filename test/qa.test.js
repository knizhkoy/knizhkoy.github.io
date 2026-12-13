// Находки проверки ChatGPT (13.12.2026) — чтобы не вернулись.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { planBooklet, planSignatures, formatSheetTable, parseSheetPairs, compareWithPlan, parseSignatureSizes } from '../site/js/engine/layouts.js';
import { composeDuplexTestSheet } from '../site/js/engine/compose.js';
import { wrap } from '../site/js/engine/templates.js';
import { makeMemo } from '../site/js/memo.js';

const FONT = 'C:\\Windows\\Fonts\\arial.ttf';
const hasFont = existsSync(FONT);

test('сверка: собственная таблица сайта (с «—» вместо пустых) — без ложных ошибок', () => {
  for (const plan of [planBooklet(7), planSignatures(120, { maxPages: 12 }), planSignatures(129)]) {
    const pairs = parseSheetPairs(formatSheetTable(plan));
    assert.deepEqual(compareWithPlan(plan, pairs), [], `${plan.kind} ${plan.pageCount}`);
  }
  // пустую можно записать и номером позиции, как считают вручную: 8/1 для 7 страниц
  const p7 = planBooklet(7);
  assert.deepEqual(compareWithPlan(p7, parseSheetPairs('8/1 2/7 6/3 4/5')), []);
  assert.deepEqual(compareWithPlan(p7, parseSheetPairs('—/1 2/7 6/3 4/5')), []);
});

test('сверка: незаконченная запись «9/» — ошибка, слова через черту — нет', () => {
  assert.throws(() => parseSheetPairs('8/1 2/7 6/3 4/5 9/'), /незаконченная запись/);
  assert.throws(() => parseSheetPairs('8/1 /3'), /незаконченная запись/);
  assert.equal(parseSheetPairs('лицо/оборот: 8/1, 2/7').length, 2);
});

test('схема тетрадей с пробелами вокруг «×»: «6 × 16 + 2 × 12»', () => {
  assert.deepEqual(parseSignatureSizes('6 × 16 + 2 × 12'), [16, 16, 16, 16, 16, 16, 12, 12]);
  assert.deepEqual(parseSignatureSizes('4 x 16, 3 х 12'), [16, 16, 16, 16, 12, 12, 12]);
});

test('памятка: без линий сгиба — где резать; в брошюре — не включать «Брошюру» в принтере', () => {
  const mini = { kind: 'minibook8', pageCount: 8 };
  assert.match(makeMemo({ plan: mini, guides: true }), /красному пунктиру/);
  assert.match(makeMemo({ plan: mini, guides: false }), /линий на листе нет/);
  assert.doesNotMatch(makeMemo({ plan: mini, guides: false }), /красному пунктиру/);
  assert.match(makeMemo({ plan: planBooklet(24) }), /НЕ включайте режим «Брошюра»/);
  assert.match(makeMemo({ plan: planSignatures(120) }), /НЕ включайте режим «Брошюра»/);
});

test('пробный лист для переворота по длинной стороне: оборот повёрнут, как обороты книги', { skip: !hasFont && 'нет шрифта Arial' }, async () => {
  const fontBytes = readFileSync(FONT);
  const long = await PDFDocument.load(await composeDuplexTestSheet({ fontBytes, flip: 'long' }));
  assert.equal(long.getPage(1).getRotation().angle, 180);
  const short = await PDFDocument.load(await composeDuplexTestSheet({ fontBytes }));
  assert.equal(short.getPage(1).getRotation().angle, 0);
});

test('шаблон: слово длиннее строки переносится по буквам, а не обрезается', { skip: !hasFont && 'нет шрифта Arial' }, async () => {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(readFileSync(FONT));
  const lines = wrap('Моя_первая_книжка_про_зимующих_птиц_нашего_двора', font, 14, 120);
  assert.ok(lines.length > 1);
  for (const l of lines) assert.ok(font.widthOfTextAtSize(l, 14) <= 120, l);
  assert.equal(lines.join(''), 'Моя_первая_книжка_про_зимующих_птиц_нашего_двора');
});
