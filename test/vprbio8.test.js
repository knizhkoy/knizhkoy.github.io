import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  META, OPEN_TYPES, PARTIAL_TYPES, STRUCTURE, SUB_ORDER, TASKS, VARIANTS,
} from '../site/js/engine/vprbio8-dannye.js';
import {
  ballySlovo, gotovyyVariant, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov,
  svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprbio8.js';

test('метаданные и структура строго по описанию ВПР 2027 (17 заданий, 45 баллов: 23 + 22)', () => {
  assert.equal(META.taskCount, 17);
  assert.equal(META.part1Count, 9);
  assert.equal(META.part2Count, 8);
  assert.equal(META.part1Points, 23);
  assert.equal(META.part2Points, 22);
  assert.equal(META.maxPoints, 45);
  assert.equal(META.minutesPart1, 45);
  assert.equal(META.minutesPart2, 45);
  assert.equal(STRUCTURE.length, 17);
  assert.equal(SUB_ORDER.length, 28);

  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + r[2], 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + r[2], 0);
  assert.equal(p1, 23);
  assert.equal(p2, 22);
  assert.equal(p1 + p2, 45);

  const expectedPoints = {
    1: 1, 2: 2, 3: 4, 4: 2, 5: 2, 6: 3, 7: 4, 8: 2, 9: 3,
    10: 2, 11: 2, 12: 4, 13: 3, 14: 3, 15: 2, 16: 4, 17: 2,
  };
  for (const [num, , pts] of STRUCTURE) {
    assert.equal(pts, expectedPoints[num], `неверный балл для № ${num}`);
  }
});

test('шкала перевода первичных баллов в отметки (2027)', () => {
  for (let b = 0; b <= 12; b++) assert.equal(ocenkaPoBallam(b), 2, `балл ${b}`);
  for (let b = 13; b <= 24; b++) assert.equal(ocenkaPoBallam(b), 3, `балл ${b}`);
  for (let b = 25; b <= 35; b++) assert.equal(ocenkaPoBallam(b), 4, `балл ${b}`);
  for (let b = 36; b <= 45; b++) assert.equal(ocenkaPoBallam(b), 5, `балл ${b}`);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(46));
});

test('банк заданий: 12 на краткие, 8 на развёрнутые, уникальные id, без длинного тире и чужих имён', () => {
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of SUB_ORDER) {
    const pool = zadaniyaPoTipu(tp);
    const isOpen = OPEN_TYPES.includes(tp);
    assert.ok(pool.length >= (isOpen ? 8 : 12), `мало заданий для ${tp}: ${pool.length}`);
  }
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Даша', 'Юля', 'Женя', 'Иван', 'Анна'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && t.fakt && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) assert.ok(!raw.includes(nm), `запрещённое имя ${nm} в ${t.id}`);
    if (t.options) {
      assert.equal(t.options.length, 4, `не 4 варианта в ${t.id}`);
      assert.equal(new Set(t.options).size, 4, `дубли вариантов в ${t.id}`);
      const ansIdx = Number(t.answer) - 1;
      assert.ok(ansIdx >= 0 && ansIdx < 4, `некорректный номер ответа в ${t.id}`);
    }
  }
});

test('8 готовых вариантов по 45 баллов без единого повтора между вариантами', () => {
  assert.equal(VARIANTS.length, 8);
  const allIds = [];
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 28);
    assert.equal(summaBallov(v), 45);
    assert.deepEqual(v.map((t) => t.type), SUB_ORDER);
    const p1 = v.filter((t) => t.part === 1).reduce((s, t) => s + t.maxPoints, 0);
    const p2 = v.filter((t) => t.part === 2).reduce((s, t) => s + t.maxPoints, 0);
    assert.equal(p1, 23);
    assert.equal(p2, 22);
    allIds.push(...v.map((t) => t.id));
  }
  assert.equal(new Set(allIds).size, 8 * 28);
});

test('300 собранных вариантов: без пустых мест и всегда 45 баллов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 28);
    assert.equal(summaBallov(v), 45);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('нормализация, частичное оценивание 2/1/0 и самооценка развёрнутых ответов', () => {
  assert.equal(normOtvet('  Ёжик, '), 'ежик');
  assert.equal(normOtvet('  Боковая   линия! '), 'боковая линия');
  assert.equal(normOtvet('−5'), '-5');

  // Частичный балл на списке (multi): порядок не важен
  const multi = { type: '2', kind: 'multi', maxPoints: 2, partial: true, answer: '13' };
  assert.equal(proveritOtvet(multi, '31').bally, 2);
  assert.equal(proveritOtvet(multi, '12').bally, 1);
  assert.equal(proveritOtvet(multi, '1').bally, 1);
  assert.equal(proveritOtvet(multi, '134').bally, 1);
  assert.equal(proveritOtvet(multi, '24').bally, 0);

  // Частичный балл на соответствии (match) и последовательности (seq): порядок важен
  const match = { type: '7.1', kind: 'match', maxPoints: 2, partial: true, answer: '1212' };
  assert.equal(proveritOtvet(match, '1212').bally, 2);
  assert.equal(proveritOtvet(match, '1211').bally, 1);
  assert.equal(proveritOtvet(match, '2112').bally, 0);

  // Список всех 9 номеров с частичным баллом
  assert.deepEqual(PARTIAL_TYPES, ['2', '3.1', '4', '7.1', '8', '11', '12.1', '13.2', '16.1']);
  assert.deepEqual(OPEN_TYPES, ['3.2', '6.2', '7.2', '9.2', '10', '12.2', '14.2', '16.2', '17']);

  // Развёрнутый ответ оценивается вручную
  const open = { type: '17', kind: 'open', maxPoints: 2, answer: 'образец' };
  assert.equal(proveritOtvet(open, 'что угодно').manual, true);
});

test('все SVG-схемы валидны, без ellipse, без NaN и undefined', () => {
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/<ellipse\b/i.test(svg), `обнаружен ellipse в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
  }
  assert.ok(count >= 40, `рисунков слишком мало: ${count}`);
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(45), '45 баллов');
  const p4 = podgotovkaPoTemam(['3.1', '7.1'], '4', '2027-04-15', new Date(2026, 11, 31));
  assert.equal(p4.targetPoints, 25);
  assert.ok(p4.calendar.length === 8);
  assert.equal(p4.potentialPoints, 8);
});

test('размер каждого файла строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/vprbio8-svg.js',
    'site/js/engine/vprbio8-chast1.js',
    'site/js/engine/vprbio8-chast2.js',
    'site/js/engine/vprbio8-dannye.js',
    'site/js/engine/vprbio8.js',
    'site/js/vprbio8-stranica.js',
    'scripts/lib/vprbio8-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
