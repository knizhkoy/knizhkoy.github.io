// Автопроверка раскладки. Запуск: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  padTo4,
  pageMap,
  signatureSheets,
  readingOrder,
  autoSignatureSizes,
  parseSignatureSizes,
  planSignatures,
  planBooklet,
  sidesOf,
  formatSheetTable,
  parseSheetPairs,
  compareWithPlan,
  planMiniBook8,
  MINIBOOK8_LAYOUT,
} from '../site/js/engine/layouts.js';

// Схема книги на 100 страниц, посчитанная вручную для учебного задания (переписана с фото тетради).
const HANDWRITTEN_SCHEME = `
Тетрадь 1
1 лист (лицо) – 16/1   1 лист (оборот) – 2/15   2 лист (лицо) – 14/3   2 лист (оборот) – 4/13
3 лист (лицо) – 12/5   3 лист (оборот) – 6/11   4 лист (лицо) – 10/7   4 лист (оборот) – 8/9
Тетрадь 2
32/17  18/31  30/19  20/29  28/21  22/27  26/23  24/25
Тетрадь 3
48/33  34/47  46/35  36/45  44/37  38/43  42/39  40/41
Тетрадь 4
64/49  50/63  62/51  52/61  60/53  54/59  58/55  56/57
Тетрадь 5
76/65  66/75  74/67  68/73  72/69  70/71
Тетрадь 6
88/77  78/87  86/79  80/85  84/81  82/83
Тетрадь 7
100/89  90/99  98/91  92/97  96/93  94/95
`;

test('padTo4 округляет до кратного 4', () => {
  assert.equal(padTo4(1), 4);
  assert.equal(padTo4(4), 4);
  assert.equal(padTo4(5), 8);
  assert.equal(padTo4(100), 100);
  assert.throws(() => padTo4(0));
  assert.throws(() => padTo4(2.5));
});

test('pageMap: пустые в конце и перед задней обложкой', () => {
  assert.deepEqual(pageMap(6, 8), [1, 2, 3, 4, 5, 6, null, null]);
  assert.deepEqual(pageMap(6, 8, 'beforeLast'), [1, 2, 3, 4, 5, null, null, 6]);
  assert.throws(() => pageMap(9, 8));
});

test('тетрадь 16 стр.: первые листы как в ручной схеме', () => {
  const s = signatureSheets(0, 16);
  assert.deepEqual(s[0], { front: [16, 1], back: [2, 15] });
  assert.deepEqual(s[1], { front: [14, 3], back: [4, 13] });
  assert.deepEqual(s[3], { front: [10, 7], back: [8, 9] });
});

test('виртуальное складывание: любая тетрадь читается подряд', () => {
  for (let size = 4; size <= 128; size += 4) {
    for (const offset of [0, 16, 52]) {
      const order = readingOrder(signatureSheets(offset, size));
      const expected = Array.from({ length: size }, (_, i) => offset + 1 + i);
      assert.deepEqual(order, expected, `тетрадь ${size} стр. с позиции ${offset + 1}`);
    }
  }
});

test('автоподбор тетрадей: 100 страниц → как в ручной схеме', () => {
  assert.deepEqual(autoSignatureSizes(100), [16, 16, 16, 16, 12, 12, 12]);
  assert.deepEqual(autoSignatureSizes(16), [16]);
  assert.deepEqual(autoSignatureSizes(17), [12, 8]);
  assert.deepEqual(autoSignatureSizes(1), [4]);
});

test('автоподбор: для 1–500 страниц тетради не толще 16 и вмещают книгу без лишних листов', () => {
  for (let n = 1; n <= 500; n++) {
    const sizes = autoSignatureSizes(n);
    const sum = sizes.reduce((a, b) => a + b, 0);
    assert.equal(sum, padTo4(n), `n=${n}`);
    assert.ok(sizes.every((s) => s >= 4 && s <= 16 && s % 4 === 0), `n=${n}: ${sizes}`);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 4, `n=${n}: тетради поровну, ${sizes}`);
  }
});

test('схема тетрадей, написанная человеком', () => {
  assert.deepEqual(parseSignatureSizes('16 16 16 16 12 12 12'), [16, 16, 16, 16, 12, 12, 12]);
  assert.deepEqual(parseSignatureSizes('4×16 + 3×12'), [16, 16, 16, 16, 12, 12, 12]);
  assert.deepEqual(parseSignatureSizes('4х16, 3x12'), [16, 16, 16, 16, 12, 12, 12]); // русская «х»
  assert.deepEqual(parseSignatureSizes('16;8'), [16, 8]);
  assert.throws(() => parseSignatureSizes('15'));
  assert.throws(() => parseSignatureSizes('шестнадцать'));
});

test('книга из тетрадей: каждая страница ровно один раз, пустые — только в конце', () => {
  for (let n = 1; n <= 300; n++) {
    const plan = planSignatures(n);
    const seen = [];
    let blanks = 0;
    for (const side of sidesOf(plan)) {
      for (const p of side.pages) (p === null ? blanks++ : seen.push(p));
    }
    seen.sort((a, b) => a - b);
    assert.deepEqual(seen, Array.from({ length: n }, (_, i) => i + 1), `n=${n}`);
    assert.equal(blanks, plan.totalPages - n, `n=${n}`);
    for (const sig of plan.signatures) {
      const order = readingOrder(sig.sheets.map((s) => ({ front: s.frontPos, back: s.backPos })));
      const expected = Array.from({ length: sig.size }, (_, i) => sig.firstPos + i);
      assert.deepEqual(order, expected, `n=${n}, тетрадь ${sig.number}`);
    }
  }
});

test('книга на 100 страниц: раскладка совпадает с ручной схемой лист в лист', () => {
  const plan = planSignatures(100);
  assert.deepEqual(plan.signatureSizes, [16, 16, 16, 16, 12, 12, 12]);
  assert.equal(plan.sheetCount, 25);
  assert.equal(sidesOf(plan).length, 50);
  const pairs = parseSheetPairs(HANDWRITTEN_SCHEME);
  assert.equal(pairs.length, 50);
  assert.deepEqual(compareWithPlan(plan, pairs), []);
});

test('сверка схемы находит ошибку', () => {
  const plan = planSignatures(100);
  const pairs = parseSheetPairs(HANDWRITTEN_SCHEME);
  pairs[5] = [11, 6]; // перепутаны местами
  const problems = compareWithPlan(plan, pairs);
  assert.equal(problems.length, 1);
  assert.match(problems[0].text, /Тетрадь 1, 3 лист \(оборот\): записано 11\/6, должно быть 6\/11/);
});

test('таблица листов печатается как в тетради', () => {
  const text = formatSheetTable(planSignatures(16));
  assert.match(text, /Тетрадь 1 \(16 стр\.\)/);
  assert.match(text, /1 лист \(лицо\)\s+— 16\/1/);
  assert.match(text, /4 лист \(оборот\) — 8\/9/);
});

test('брошюра на 24 страницы: 6 листов, внешний 24/1 и 2/23', () => {
  const plan = planBooklet(24);
  assert.equal(plan.kind, 'booklet');
  assert.equal(plan.sheetCount, 6);
  assert.deepEqual(plan.signatures[0].sheets[0].front, [24, 1]);
  assert.deepEqual(plan.signatures[0].sheets[0].back, [2, 23]);
  assert.deepEqual(plan.signatures[0].sheets[5].back, [12, 13]); // середина брошюры
});

test('брошюра: задняя обложка остаётся снаружи, если пустые — перед ней', () => {
  const plan = planBooklet(22, { blanks: 'beforeLast' });
  assert.equal(plan.totalPages, 24);
  assert.deepEqual(plan.signatures[0].sheets[0].front, [22, 1]);
  assert.deepEqual(plan.signatures[0].sheets[0].back, [2, null]);
});

test('брошюра толще 64 страниц — предупреждение', () => {
  assert.equal(planBooklet(64).warnings.length, 0);
  assert.equal(planBooklet(68).warnings.length, 1);
});

test('книжка из одного листа: общепринятая раскладка 5 4 3 2 / 6 7 8 1', () => {
  const plan = planMiniBook8(8);
  const grid = [[], []];
  for (const c of plan.cells) grid[c.row][c.col] = c.page;
  assert.deepEqual(grid[0], [5, 4, 3, 2]);
  assert.deepEqual(grid[1], [6, 7, 8, 1]);
  assert.ok(plan.cells.filter((c) => c.row === 0).every((c) => c.rotate === 180));
  assert.ok(plan.cells.filter((c) => c.row === 1).every((c) => c.rotate === 0));
  assert.deepEqual(
    MINIBOOK8_LAYOUT.map((c) => c.position).sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
});

test('книжка из одного листа: меньше 8 страниц — пустые, больше 8 — ошибка', () => {
  const plan = planMiniBook8(6);
  assert.equal(plan.blankPages, 2);
  assert.deepEqual(plan.cells.filter((c) => c.page === null).map((c) => c.position).sort(), [7, 8]);
  const back = planMiniBook8(6, { blanks: 'beforeLast' });
  assert.deepEqual(back.cells.find((c) => c.position === 8).page, 6);
  assert.throws(() => planMiniBook8(9), /помещается 8 страниц/);
});
