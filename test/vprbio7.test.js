import test from 'node:test';
import assert from 'node:assert/strict';
import { META, STRUCTURE, TYPE_ORDER } from '../site/js/engine/vprbio7-dannye.js';
import {
  TASKS, VARIANTS, gotovyyVariant, itogChasti, itogVariantBally,
  normOtvet, ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet,
  sobratVariant, summaBallov, svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprbio7.js';

const EXPECTED_POINTS = {
  '1.1': 1, '1.2': 2, '2': 1, '3': 2, '4': 2, '5': 2,
  '6.1': 1, '6.2': 1, '7.1': 1, '7.2': 1, '8': 1, '9': 3,
  '10.1': 2, '10.2': 2,
  '11.1': 2, '11.2': 2, '11.3': 2, '12': 2, '13': 3, '14': 1,
  '15.1': 1, '15.2': 1, '15.3': 1, '16': 2, '17': 1, '18': 2,
};

test('официальная структура ВПР 2027: 18 заданий, 2 части (22 + 20 = 42 балла)', () => {
  assert.equal(META.year, 2027);
  assert.equal(META.tasksCount, 18);
  assert.equal(META.part1Minutes, 45);
  assert.equal(META.part2Minutes, 45);
  assert.equal(META.part1Max, 22);
  assert.equal(META.part2Max, 20);
  assert.equal(META.maxPoints, 42);
  assert.equal(STRUCTURE.length, 18);

  const p1 = STRUCTURE.filter((r) => r[2] === '1').reduce((s, r) => s + Number(r[3]), 0);
  const p2 = STRUCTURE.filter((r) => r[2] === '2').reduce((s, r) => s + Number(r[3]), 0);
  assert.equal(p1, 22);
  assert.equal(p2, 20);
  assert.equal(p1 + p2, 42);

  for (const tp of TYPE_ORDER) {
    assert.ok(EXPECTED_POINTS[tp] !== undefined, `Лишний тип ${tp}`);
  }
  assert.equal(TYPE_ORDER.length, Object.keys(EXPECTED_POINTS).length);
});

test('шкала перевода баллов 2027 года: 0–10, 11–22, 23–33, 34–42', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(10), 2);
  assert.equal(ocenkaPoBallam(11), 3);
  assert.equal(ocenkaPoBallam(22), 3);
  assert.equal(ocenkaPoBallam(23), 4);
  assert.equal(ocenkaPoBallam(33), 4);
  assert.equal(ocenkaPoBallam(34), 5);
  assert.equal(ocenkaPoBallam(42), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(43));
});

test('размер банка: >=12 на краткие/выборные типы и >=5 на развёрнутые, id уникальны', () => {
  const ids = new Set(TASKS.map((t) => t.id));
  assert.equal(ids.size, TASKS.length, 'Найдены повторяющиеся id заданий');
  for (const tp of TYPE_ORDER) {
    const list = zadaniyaPoTipu(tp);
    assert.ok(list.length > 0, `Пустой тип ${tp}`);
    const isAuto = list[0].auto;
    const min = isAuto ? 12 : 5;
    assert.ok(list.length >= min, `Тип ${tp}: ожидалось >= ${min}, получено ${list.length}`);
    for (const t of list) {
      assert.equal(t.points, EXPECTED_POINTS[tp], `${t.id}: неверный балл ${t.points}`);
    }
  }
});

test('нет длинного тире и заполнены все обязательные поля', () => {
  const dump = JSON.stringify({ META, STRUCTURE, TASKS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  for (const t of TASKS) {
    assert.ok(t.id && t.prompt && t.answer && t.displayAnswer && t.hint && t.fakt, `Неполное задание ${t.id}`);
    assert.ok(Array.isArray(t.steps) && t.steps.length > 0, `Нет шагов решения в ${t.id}`);
  }
});

test('задания с выбором ответа (8 и 14): 4 уникальных варианта и допустимый номер ответа', () => {
  for (const tp of ['8', '14']) {
    for (const t of zadaniyaPoTipu(tp)) {
      assert.equal(t.options.length, 4, `${t.id}: должно быть 4 варианта`);
      assert.equal(new Set(t.options).size, 4, `${t.id}: повторяющиеся варианты`);
      assert.ok(['1', '2', '3', '4'].includes(t.answer), `${t.id}: неверный ответ ${t.answer}`);
    }
  }
});

test('частичные баллы: задание 3 (перестановка 2 элементов = 1 б., >2 = 0 б.)', () => {
  const t = zadaniyaPoTipu('3')[0]; // 34251
  assert.equal(proveritOtvet(t, '34251').bally, 2);
  assert.equal(proveritOtvet(t, '3 4 2 5 1').bally, 2);
  assert.equal(proveritOtvet(t, '32451').bally, 1); // swap 4 and 2
  assert.equal(proveritOtvet(t, '12345').bally, 0); // >2 out of place
  assert.equal(proveritOtvet(t, '').pusto, true);
});

test('частичные баллы: задания 4, 12, 16 (set) и задание 5 (terms)', () => {
  const t4 = { ...zadaniyaPoTipu('4')[0], answer: '235', accept: undefined };
  assert.equal(proveritOtvet(t4, '235').bally, 2);
  assert.equal(proveritOtvet(t4, '5, 3, 2').bally, 2);
  assert.equal(proveritOtvet(t4, '23').bally, 1);     // 1 пропущена
  assert.equal(proveritOtvet(t4, '2351').bally, 1);   // 1 лишняя
  assert.equal(proveritOtvet(t4, '234').bally, 1);    // 1 заменена
  assert.equal(proveritOtvet(t4, '146').bally, 0);    // 2+ ошибки

  const t5 = { ...zadaniyaPoTipu('5')[0], answer: '235', accept: undefined };
  assert.equal(proveritOtvet(t5, '235').bally, 2);
  assert.equal(proveritOtvet(t5, '234').bally, 1);    // 1 ошибка
  assert.equal(proveritOtvet(t5, '23').bally, 1);     // 1 пропущена
  assert.equal(proveritOtvet(t5, '532').bally, 0);    // 2 позиции неверны
});

test('нормализация кратких ответов (ё/е, регистр, пробелы, знаки)', () => {
  assert.equal(normOtvet('  Моховидные! '), 'моховидные');
  assert.equal(normOtvet('Паслёновые'), 'пасленовые');
  const t = zadaniyaPoTipu('1.1')[0];
  assert.equal(proveritOtvet(t, ' МХИ ').verno, true);
  assert.equal(proveritOtvet(t, 'МОХОВИДНЫЕ').bally, 1);
  const t15 = zadaniyaPoTipu('15.1').find((x) => x.id === 't151-05');
  assert.equal(proveritOtvet(t15, 'паслёновые').verno, true);
  assert.equal(proveritOtvet(t15, 'пасленовые').verno, true);
});

test('8 готовых вариантов и 300 собранных вариантов: ровно 42 балла без пустых мест', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.equal(summaBallov(v), 42);
    const full = v.map((t) => t.points);
    assert.equal(itogChasti(v, full, 1), 22);
    assert.equal(itogChasti(v, full, 2), 20);
    assert.equal(itogVariantBally(v, full), 42);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 42);
  }
});

test('SVG-схемы корректны и не содержат NaN/undefined', () => {
  const withSvg = TASKS.filter((t) => t.svgType);
  assert.ok(withSvg.length >= 20);
  for (const t of withSvg) {
    const s = svgZadaniya(t);
    assert.ok(s.startsWith('<svg') && s.includes('viewBox='), `${t.id}: неверный SVG`);
    assert.equal(/NaN|undefined|null/.test(s), false, `${t.id}: мусор в SVG`);
  }
});

test('план подготовки рассчитывает нехватку баллов и сортирует слабые темы', () => {
  const v = gotovyyVariant(0);
  const sc = v.map(() => 0);
  sc[0] = 1; // 1.1 верно
  const pl = podgotovkaPoTemam(4, v, sc);
  assert.equal(pl.need, 23);
  assert.equal(pl.current, 1);
  assert.equal(pl.gap, 22);
  assert.ok(pl.lost[0].diff >= pl.lost[1].diff);
});
