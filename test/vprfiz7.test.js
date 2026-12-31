import test from 'node:test';
import assert from 'node:assert/strict';
import { META, REF_CONSTANTS, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprfiz7-dannye.js';
import {
  gotovyyVariant, itogVariantBally, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov, svgZadaniya,
} from '../site/js/engine/vprfiz7.js';

const ALLOWED_NAMES = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);

test('структура и количество заданий по каждому номеру (не меньше 12)', () => {
  assert.equal(META.maxPoints, 18);
  assert.equal(META.minutes, 90);
  assert.equal(STRUCTURE.length, 10);
  for (const tp of TYPE_ORDER) {
    const cnt = TASKS.filter((t) => t.type === tp).length;
    assert.ok(cnt >= 12, `Тип ${tp}: ожидалось >= 12, получено ${cnt}`);
  }
  for (const tp of ['1', '2', '4', '6', '8', '9']) {
    const cnt = TASKS.filter((t) => t.type === tp).length;
    assert.ok(cnt >= 14, `Автопроверяемый тип ${tp}: ожидалось >= 14, получено ${cnt}`);
  }
});

test('нет длинного тире и все поля заполнены', () => {
  const dump = JSON.stringify({ META, STRUCTURE, REF_CONSTANTS, TASKS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  for (const t of TASKS) {
    assert.ok(t.id && t.prompt && t.answer !== undefined && t.hint && t.steps.length > 0);
  }
});

test('проверка имён в заданиях (только допустимые)', () => {
  const forbidden = ['Вася', 'Маша', 'Даша', 'Саша', 'Дима', 'Аня', 'Таня', 'Настя', 'Витя', 'Женя', 'Боря', 'Юра'];
  const dump = JSON.stringify(TASKS);
  for (const name of forbidden) {
    assert.equal(dump.includes(name), false, `Найдено недопустимое имя: ${name}`);
  }
  assert.ok(ALLOWED_NAMES.size === 8);
});

test('независимый пересчёт заданий № 1 в единицах СИ', () => {
  const expected = {
    't1-1': 5 * 24,
    't1-2': 720 / 36,
    't1-3': 600 / 1.5,
    't1-4': 2700 * 0.002,
    't1-5': (3.9 / 7800) * 1000,
    't1-6': 3.5 * 10,
    't1-7': 45 / 10,
    't1-8': 180 / 0.6,
    't1-9': 200 * 0.05,
    't1-10': 12 / 0.04,
    't1-11': 72 / 3.6,
    't1-12': 400 * Math.pow(0.5, 3),
    't1-13': 2 * 180,
    't1-14': (60 / 0.02) / 1000,
  };
  for (const [id, want] of Object.entries(expected)) {
    const t = TASKS.find((x) => x.id === id);
    assert.ok(t, id);
    assert.ok(Math.abs(Number(t.answer.replace(',', '.')) - want) < 1e-6, `${id}: ожидалось ${want}, получено ${t.answer}`);
  }
});

test('независимый пересчёт заданий № 4 (гидростатика) и № 9 (работа/мощность/КПД)', () => {
  const expected = {
    't4-1': (1000 * 10 * 3) / 1000,
    't4-2': 800 * 10 * 0.5,
    't4-3': 1000 * 10 * 0.004,
    't4-4': (4000 / 10000) * 100,
    't4-5': 800 * 10 * 0.005,
    't4-6': 760 - 120 / 12,
    't4-7': 4000 * (0.01 / 0.2),
    't4-8': 18,
    't4-9': (1030 * 10 * 10) / 1000,
    't4-10': (25 / 10000) * 1000,
    't4-11': (1800 / 9000) * 100,
    't4-12': (800 * 10 * 2.5) / 1000,
    't4-13': 50 / 2,
    't4-14': 1000 * 10 * 0.0005,
    't9-1': (2000 * 6) / 1000,
    't9-2': 3600 / 12,
    't9-3': 4 * 10 * 1.5,
    't9-4': (400 / 500) * 100,
    't9-5': (200 * 25) / 1000,
    't9-6': 9000 / 150,
    't9-7': 45 * 8,
    't9-8': 180 / 0.75,
    't9-9': (50 * 10 * 6) / 20,
    't9-10': 3 * 10 * 4,
    't9-11': 300 * 2,
    't9-12': ((800 - 200) / 800) * 100,
    't9-13': (300 * 10 * 4) / 15,
    't9-14': 18000 / 60,
  };
  for (const [id, want] of Object.entries(expected)) {
    const t = TASKS.find((x) => x.id === id);
    assert.ok(t, id);
    assert.ok(Math.abs(Number(t.answer.replace(',', '.')) - want) < 1e-6, `${id}: ожидалось ${want}, получено ${t.answer}`);
  }
});

test('SVG-чертежи строятся для графиков, шкал и рычагов без NaN', () => {
  const withSvg = TASKS.filter((t) => t.svgType);
  assert.ok(withSvg.length >= 28);
  for (const t of withSvg) {
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg'), t.id);
    assert.equal(/NaN|undefined|null/.test(svg), false, `${t.id}: ошибка в SVG`);
  }
});

test('нормализация и проверка ответов (запятая, точка, пробелы, ё)', () => {
  assert.equal(normOtvet('  12 , 5 '), '12.5');
  assert.equal(normOtvet('Ёж'), 'еж');
  const t = TASKS.find((x) => x.id === 't1-4'); // 5,4
  assert.equal(proveritOtvet(t, '5.4').verno, true);
  assert.equal(proveritOtvet(t, ' 5,4 ').verno, true);
  assert.equal(proveritOtvet(t, '5,5').verno, false);
});

test('8 готовых вариантов и 300 случайных: сумма 18 баллов, без повторов', () => {
  assert.equal(VARIANTS.length, 8);
  const seen = new Set();
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 10);
    assert.equal(summaBallov(v), 18);
    assert.equal(new Set(v.map((t) => t.id)).size, 10);
    for (const t of v) {
      assert.equal(seen.has(t.id), false, `Повтор ${t.id} в готовых вариантах`);
      seen.add(t.id);
    }
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 10);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 18);
  }
});

test('шкала перевода баллов в отметку и план подготовки', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(4), 2);
  assert.equal(ocenkaPoBallam(5), 3);
  assert.equal(ocenkaPoBallam(9), 3);
  assert.equal(ocenkaPoBallam(10), 4);
  assert.equal(ocenkaPoBallam(14), 4);
  assert.equal(ocenkaPoBallam(15), 5);
  assert.equal(ocenkaPoBallam(18), 5);
  const v = gotovyyVariant(0);
  assert.equal(itogVariantBally(v, v.map((t) => t.points)), 18);
  const plan = podgotovkaPoTemam(['1', '4', '5'], '2027-04-20', new Date(2027, 3, 1));
  assert.equal(plan.potential, 6);
  assert.ok(plan.plan.length > 0);
});
