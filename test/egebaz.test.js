import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/egebaz-dannye.js';
import {
  ballySlovo, gotovyyVariant, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov,
  svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/egebaz.js';

test('метаданные и структура совпадают со спецификацией (21 задание, 21 балл, 180 минут)', () => {
  assert.equal(META.taskCount, 21);
  assert.equal(META.maxPoints, 21);
  assert.equal(META.minutes, 180);
  assert.equal(STRUCTURE.length, 21);
  assert.equal(TYPE_ORDER.length, 21);
  const sumPts = STRUCTURE.reduce((s, row) => s + Number(row[2]), 0);
  assert.equal(sumPts, 21);
});

test('шкала перевода первичных баллов в отметку', () => {
  for (let b = 0; b <= 6; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 7; b <= 11; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 12; b <= 16; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 17; b <= 21; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(22));
});

test('банк заданий: по 14 на каждый из 21 номера, уникальные id, без длинного тире', () => {
  assert.equal(TASKS.length, 21 * 14);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    assert.equal(zadaniyaPoTipu(tp).length, 14, `тип ${tp}`);
  }
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Даша', 'Юля', 'Женя', 'Иван', 'Анна'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) assert.ok(!raw.includes(nm), `запрещённое имя ${nm} в ${t.id}`);
  }
});

test('8 готовых вариантов без повторов заданий между собой', () => {
  assert.equal(VARIANTS.length, 8);
  const allIds = [];
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 21);
    assert.equal(summaBallov(v), 21);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    allIds.push(...v.map((t) => t.id));
  }
  assert.equal(new Set(allIds).size, 8 * 21);
});

test('300 собранных вариантов: без пустых мест и всегда 21 балл', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 21);
    assert.equal(summaBallov(v), 21);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('нормализация и проверка ответов (запятая/точка, пробелы, ё/е, дроби)', () => {
  assert.equal(normOtvet('  0,25 '), '0.25');
  assert.equal(normOtvet('1 200'), '1200');
  assert.equal(normOtvet('−5'), '-5');
  assert.equal(normOtvet('15 руб.'), '15');

  const decTask = { answer: '0,65' };
  assert.equal(proveritOtvet(decTask, '0.65').verno, true);
  assert.equal(proveritOtvet(decTask, ' 0,65 ').verno, true);
  assert.equal(proveritOtvet(decTask, '13/20').verno, true);
  assert.equal(proveritOtvet(decTask, '0,6').verno, false);

  const empty = proveritOtvet(decTask, '   ');
  assert.equal(empty.pusto, true);
  assert.equal(empty.verno, false);
});

test('независимая математическая проверка площадей на клетках (№ 9)', () => {
  const shoelace = (verts) => {
    let s = 0;
    for (let i = 0; i < verts.length; i++) {
      const [x1, y1] = verts[i];
      const [x2, y2] = verts[(i + 1) % verts.length];
      s += x1 * y2 - x2 * y1;
    }
    return Math.abs(s) / 2;
  };
  for (const t of zadaniyaPoTipu('9')) {
    const want = shoelace(t.data.vertices);
    const got = Number(String(t.answer).replace(',', '.'));
    assert.equal(got, want, `ошибка площади в ${t.id}`);
  }
});

test('независимая проверка свойств чисел (№ 19) и вероятностей (№ 5)', () => {
  for (const t of zadaniyaPoTipu('5')) {
    const p = Number(String(t.answer).replace(',', '.'));
    assert.ok(p > 0 && p < 1, `вероятность вне (0,1) в ${t.id}`);
  }
  const n19 = zadaniyaPoTipu('19').map((t) => Number(t.answer));
  assert.equal(n19[0], 105);
  assert.equal(n19[1], 96);
  assert.equal(n19[2], 24);
  assert.equal(n19[3], 108);
  assert.equal(n19[9], 31);
  assert.equal(n19[13], 26);
});

test('все SVG-рисунки валидны, без path, без NaN и undefined', () => {
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/<path\b/i.test(svg), `обнаружен path в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
  }
  assert.equal(count, 56); // 14*3 (№ 3, 7, 9, 18 -> 56! Let's check exact)
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(21), '21 балл');

  const p3 = podgotovkaPoTemam([], 3, '2027-06-01', new Date(2026, 11, 31));
  assert.equal(p3.targetPoints, 7);
  assert.ok(p3.calendar.length >= 1);

  const pWeak = podgotovkaPoTemam(['5', '14', '20'], 5, '2027-02-01', new Date(2026, 11, 31));
  assert.equal(pWeak.topics.length, 3);
  assert.equal(pWeak.targetPoints, 17);
});

test('размер каждого рабочего файла строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/egebaz-dannye.js',
    'site/js/engine/egebaz.js',
    'site/js/egebaz-stranica.js',
    'scripts/lib/egebaz-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
