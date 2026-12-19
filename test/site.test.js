// Автопроверка частей сайта без внешнего вида: памятка, подсказка формата, схема листа.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planBooklet, planSignatures, planMiniBook8 } from '../site/js/engine/layouts.js';
import { makeMemo } from '../site/js/memo.js';
import { adviseFormat } from '../site/js/advice.js';
import { sheetTableHtml } from '../site/js/preview.js';
import { STORIES, VIEW_W, VIEW_H } from '../site/js/anim.js';
import { foldPoints } from '../site/js/fold.js';
import { positionsOf, spreadsOf, sidesList, sideBoxes, fitInCell, leafSize } from '../site/js/sheets.js';
import { spreadLayout } from '../site/js/engine/compose.js';
import { THEMES } from '../site/js/engine/templates.js';
import { readFileSync, existsSync } from 'node:fs';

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
  const { plural, sheetsWord, shortScheme } = await import('../site/js/words.js');
  assert.equal(shortScheme([16, 16, 12]), '2×16 + 12');
  assert.equal(shortScheme([8]), '8');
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

test('таблица листов книги из тетрадей', () => {
  const table = sheetTableHtml(planSignatures(100));
  assert.equal((table.match(/<tr>/g) || []).length, 26); // заголовок + 25 листов
});

test('анимация «Как это работает»: все сцены собраны, страницы не вылезают за картинку', () => {
  for (const [key, make] of Object.entries(STORIES)) {
    const { els, scenes } = make();
    const ids = new Set(els.map((e) => e.id));
    assert.equal(ids.size, els.length, `${key}: имена элементов не повторяются`);
    assert.ok(scenes.length >= 5, key);
    for (const sc of scenes) {
      assert.ok(sc.title && sc.text, `${key}: у шага есть заголовок и пояснение`);
      assert.equal(sc.frames[0].at, 0);
      for (const f of sc.frames) {
        for (const [id, s] of Object.entries(f.set)) {
          assert.ok(ids.has(id), `${key} «${sc.title}»: нет элемента ${id}`);
          if ((s.o ?? 1) === 0 || !id.startsWith('p')) continue;
          const kx = Math.abs(s.sx ?? s.s ?? 1);
          const ky = Math.abs(s.sy ?? s.s ?? 1);
          const turned = s.r === 90 || s.r === 270;
          const hw = ((turned ? 56 : 40) * kx) / 2;
          const hh = ((turned ? 40 : 56) * ky) / 2;
          assert.ok(s.x - hw >= 0 && s.x + hw <= VIEW_W && s.y - hh >= 0 && s.y + hh <= VIEW_H, `${key} «${sc.title}»: ${id} за краем (${s.x}, ${s.y})`);
        }
      }
    }
  }
});

test('анимация показывает ту же раскладку, что делает сайт', () => {
  // брошюра: на листах — как в planBooklet(8)
  const b = STORIES.booklet();
  const grid = b.scenes[1].frames[0].set;
  for (const sh of planBooklet(8).signatures[0].sheets) {
    assert.ok(grid[`p${sh.front[0]}`].x < grid[`p${sh.front[1]}`].x, 'левая и правая страницы лица');
    assert.equal(grid[`p${sh.front[0]}`].y, grid[`p${sh.front[1]}`].y);
    assert.equal(grid[`p${sh.back[0]}`].y, grid[`p${sh.front[0]}`].y, 'оборот — в одном ряду с лицом своего листа');
  }
  assert.match(b.scenes[2].text, /8 и 1.*2 и 7/);
  // книжка-малышка: верхний ряд вверх ногами — как в planMiniBook8
  const m = STORIES.minibook();
  const sheet = m.scenes[1].frames[0].set;
  for (const c of planMiniBook8(8).cells) assert.equal(sheet[`p${c.page}`].r, c.rotate, `страница ${c.page}`);
  // книга: 3 тетради по 8 страниц
  const k = STORIES.book();
  assert.equal(k.els.filter((e) => e.type === 'page').length, 24);
  assert.equal(k.els.filter((e) => e.id.startsWith('sig-')).length, 3);
});

test('предпросмотр: развороты готовой книжки и место страниц на листе', () => {
  // 27 страниц, пустая — перед задней обложкой: в конце книжки разворот «26 | пустая», сзади — 27
  const plan = planBooklet(27, { blanks: 'beforeLast' });
  const pos = positionsOf(plan);
  assert.equal(pos[1], 1);
  assert.equal(pos[27], null);
  assert.equal(pos[28], 27);
  const spreads = spreadsOf(plan);
  assert.equal(spreads.length, 15); // обложка + 13 разворотов + задняя
  assert.deepEqual(spreads[0], { left: undefined, right: 1 });
  assert.deepEqual(spreads[13], { left: 26, right: 27 });
  assert.deepEqual(spreads[14], { left: 28, right: undefined });
  assert.equal(sidesList(plan).length, 14);
  assert.deepEqual(positionsOf(planMiniBook8(6, { blanks: 'beforeLast' })).slice(1), [1, 2, 3, 4, 5, null, null, 6]);

  // страницы прижаты к сгибу; альбомная среди книжных повёрнута набок
  const A4 = [297, 210];
  const sizes = [[210, 297], [210, 297], [297, 210], [210, 297]];
  const lay = spreadLayout(sizes, A4[0] / 2, A4[1]);
  const [left, right] = sideBoxes([2, 3], lay, A4);
  assert.ok(Math.abs(left.x + left.w - 148.5) < 0.01, 'левая — правым краем к сгибу');
  assert.ok(Math.abs(right.x - 148.5) < 0.01, 'правая — левым краем к сгибу');
  assert.equal(right.rotate, 270);
  assert.ok(right.h > right.w, 'повёрнутая альбомная стоит как книжная');
  assert.deepEqual(sideBoxes([null, 1], lay, A4)[0], null);

  // страница готовой книжки: половина листа (брошюра, книга) или клетка листа (книжка-малышка)
  assert.deepEqual(leafSize('booklet', 'A4'), [148.5, 210]);
  assert.deepEqual(leafSize('signatures', 'A3'), [210, 297]);
  assert.deepEqual(leafSize('minibook', 'A4'), [74.25, 105]);

  // картинка в клетке книжки-малышки — с полем 4 мм и по центру
  const box = fitInCell([300, 400], 74.25, 105);
  assert.ok(box.w <= 74.25 - 8 + 1e-9 && box.h <= 105 - 8 + 1e-9);
  assert.ok(Math.abs(box.x * 2 + box.w - 74.25) < 1e-9);
});

test('«Готовый шаблон»: у каждой темы в списке — её готовый файл из папки shablony', () => {
  const html = readFileSync(new URL('../site/knizhka-iz-lista/index.html', import.meta.url), 'utf8');
  const options = [...html.matchAll(/<option value="(\w+)"(?: selected)? data-file="([^"]+)">/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(Object.fromEntries(options), Object.fromEntries(Object.entries(THEMES).map(([key, t]) => [key, t.file])));
  for (const [, file] of options) assert.ok(existsSync(new URL(`../site/shablony/${file}`, import.meta.url)), file);
});
test('живой показ сборки: клетки не растягиваются, книжка закрывается обложкой вперёд', () => {
  const len = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let t = 0; t <= 4.0001; t += 0.05) {
    const p = foldPoints(t);
    assert.equal(p.length, 8);
    p.forEach((a, i) => assert.ok(Math.abs(len([a, p[(i + 1) % 8]]) - 80) < 1e-6, `t=${t.toFixed(2)}, страница ${i + 1}`));
  }
  const tips = foldPoints(4).filter((_, i) => i % 2); // лепестки 1/2, 3/4, 5/6, 7/8
  for (let i = 1; i < 4; i++) assert.ok(tips[i][1] < tips[i - 1][1], 'каждый следующий лепесток — позади предыдущего');
});