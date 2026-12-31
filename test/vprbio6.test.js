import test from 'node:test';
import assert from 'node:assert/strict';
import { META, STRUCTURE, TASKS, TYPE_ORDER, TYPE_POINTS, VARIANTS } from '../site/js/engine/vprbio6-dannye.js';
import {
  gotovyyVariant, itogVariantBally, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov, svgZadaniya,
} from '../site/js/engine/vprbio6.js';

const EXPECTED_POINTS = {
  1: 3, 2: 2, 3: 2, 4: 3, 5: 2, 6: 2, 7: 3, 8: 1,
  9: 2, 10: 4, 11: 7, 12: 2, 13: 2, 14: 3, 15: 2, 16: 1,
};

test('структура, время и сумма баллов строго по описанию ВПР 2027 (41 балл)', () => {
  assert.equal(META.year, 2027);
  assert.equal(META.tasksCount, 16);
  assert.equal(META.minutes, 90);
  assert.equal(META.maxPoints, 41);
  assert.equal(STRUCTURE.length, 16);
  const sumStruct = STRUCTURE.reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(sumStruct, 41);

  for (let num = 1; num <= 16; num++) {
    const subSum = TYPE_ORDER.filter((tp) => Number(tp.split('.')[0]) === num)
      .reduce((s, tp) => s + TYPE_POINTS[tp], 0);
    assert.equal(subSum, EXPECTED_POINTS[num], `Номер ${num}: ожидалось ${EXPECTED_POINTS[num]}, получено ${subSum}`);
  }
  const totalTypePts = TYPE_ORDER.reduce((s, tp) => s + TYPE_POINTS[tp], 0);
  assert.equal(totalTypePts, 41);
});

test('достаточное количество уникальных заданий по каждому номеру', () => {
  const ids = new Set();
  for (const t of TASKS) {
    assert.equal(ids.has(t.id), false, `Дубликат id: ${t.id}`);
    ids.add(t.id);
    assert.ok(t.prompt && t.hint && t.displayAnswer && t.steps.length > 0 && t.fakt, `Неполное задание ${t.id}`);
    if (!t.auto) assert.ok(t.criteria, `Нет критериев у развёрнутого задания ${t.id}`);
  }
  for (const tp of TYPE_ORDER) {
    const list = TASKS.filter((t) => t.type === tp);
    const minCount = list[0].auto ? 12 : 5;
    assert.ok(list.length >= minCount, `Тип ${tp}: ожидалось >= ${minCount}, получено ${list.length}`);
  }
});

test('нет длинного тире и шкала перевода в отметки точна', () => {
  const dump = JSON.stringify({ META, STRUCTURE, TASKS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');

  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(10), 2);
  assert.equal(ocenkaPoBallam(11), 3);
  assert.equal(ocenkaPoBallam(22), 3);
  assert.equal(ocenkaPoBallam(23), 4);
  assert.equal(ocenkaPoBallam(33), 4);
  assert.equal(ocenkaPoBallam(34), 5);
  assert.equal(ocenkaPoBallam(41), 5);
});

test('частичные баллы для заданий на соответствие и выбор (1 ошибка = 1 б.)', () => {
  const t3 = TASKS.find((t) => t.type === '3');
  assert.equal(t3.points, 2);
  assert.equal(proveritOtvet(t3, t3.answer).bally, 2);
  // 1 замена цифры
  const wrongOne = `${t3.answer[0]}${t3.answer[1]}${t3.answer[2] === '9' ? '8' : '9'}`;
  assert.equal(proveritOtvet(t3, wrongOne).bally, 1);
  // 1 лишняя цифра
  assert.equal(proveritOtvet(t3, `${t3.answer}9`).bally, 1);
  // 1 пропущенная цифра
  assert.equal(proveritOtvet(t3, t3.answer.slice(0, 2)).bally, 1);
  // 2 ошибки
  assert.equal(proveritOtvet(t3, '999').bally, 0);

  const t141 = TASKS.find((t) => t.type === '14.1');
  assert.equal(t141.points, 1);
  assert.equal(proveritOtvet(t141, t141.answer).bally, 1);
  assert.equal(proveritOtvet(t141, '99').bally, 0);
});

test('независимая проверка расчётов увеличения микроскопа (7.2)', () => {
  for (const t of TASKS.filter((x) => x.type === '7.2')) {
    const m1 = /окуляр\D+×(\d+)\D+объектив\D+×(\d+)/i.exec(t.prompt);
    if (m1) {
      assert.equal(Number(t.answer), Number(m1[1]) * Number(m1[2]), t.id);
    }
    const m2 = /окуляр\s*×(\d+)\D+равно\s*×(\d+)/i.exec(t.prompt);
    if (m2) {
      assert.equal(Number(t.answer), Number(m2[2]) / Number(m2[1]), t.id);
    }
  }
});

test('нормализация ответов и проверка SVG-схем', () => {
  assert.equal(normOtvet('  Перекрёстное,  ОПЫЛЕНИЕ! '), 'перекрестное опыление');
  const t1 = TASKS.find((t) => t.id === 'b11-01');
  assert.equal(proveritOtvet(t1, '  Фотосинтез ').verno, true);
  const t4 = TASKS.find((t) => t.id === 'b12-03');
  assert.equal(proveritOtvet(t4, 'НАБЛЮДЕНИЕ').verno, true);

  for (const t of TASKS.filter((x) => x.svgType)) {
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Некорректный SVG у ${t.id}`);
  }
});

test('8 готовых вариантов и 300 собранных вариантов: ровно 41 балл, без пустых мест', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.equal(summaBallov(v), 41);
    assert.equal(new Set(v.map((t) => t.id)).size, v.length);
    const fullScores = v.map((t) => t.points);
    assert.equal(itogVariantBally(v, fullScores), 41);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 41);
  }
});

test('подбор тем в плане подготовки', () => {
  const res = podgotovkaPoTemam(['11.1', '3', '16', '3']);
  assert.equal(res.items.length, 3);
  assert.equal(res.totalGain, 5);
  assert.ok(res.items[0].points >= res.items[1].points);
});
