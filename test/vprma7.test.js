// Тесты движка и банка заданий ВПР по математике 7 класс (2027, базовый уровень).
import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprma7-dannye.js';
import {
  gotovyyVariant, itogiPoKursam, ocenkaPoKursu, podgotovkaPoTemam,
  proveritOtvet, sobratVariant, summaBallov, svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprma7.js';

test('структура и сумма баллов совпадают с описанием ВПР 2027 (базовый уровень)', () => {
  assert.equal(TYPE_ORDER.length, 19);
  assert.equal(STRUCTURE.length, 19);
  assert.equal(META.maxPoints, 24);
  const sumStruct = STRUCTURE.reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(sumStruct, 24);
  assert.equal(COURSES.alg.max + COURSES.geom.max + COURSES.stat.max, 24);
});

test('в каждом типе по 12 уникальных заданий без длинного тире и чужих имён', () => {
  const seenIds = new Set();
  for (const tp of TYPE_ORDER) {
    const pool = zadaniyaPoTipu(tp);
    assert.equal(pool.length, 12, `тип ${tp}`);
    for (const t of pool) {
      assert.ok(!seenIds.has(t.id), `повтор id ${t.id}`);
      seenIds.add(t.id);
      assert.ok(t.prompt && t.answer && t.hint && t.steps.length >= 2, `неполное задание ${t.id}`);
      assert.ok(!t.prompt.includes('\u2014'), `длинное тире в ${t.id}`);
    }
  }
});

test('варианты выбора уникальны, без повторов, позиции сбалансированы', () => {
  const pos4 = [0, 0, 0, 0];
  const pos13 = [0, 0, 0];
  for (const t of TASKS) {
    if (!t.options) continue;
    assert.equal(new Set(t.options).size, t.options.length, `дубли вариантов в ${t.id}`);
    if (t.type === '4') pos4[Number(t.answer) - 1] += 1;
    if (t.type === '13') pos13[Number(t.answer) - 1] += 1;
  }
  assert.deepEqual(pos4, [3, 3, 3, 3]);
  assert.deepEqual(pos13, [4, 4, 4]);
});

test('8 готовых вариантов не повторяют задания и дают сумму 24 балла', () => {
  assert.equal(VARIANTS.length, 8);
  const allUsed = new Set();
  VARIANTS.forEach((_, vi) => {
    const v = gotovyyVariant(vi);
    assert.equal(v.length, 19);
    assert.equal(summaBallov(v), 24);
    v.forEach((t) => {
      assert.ok(!allUsed.has(t.id), `повтор задания ${t.id} в готовых вариантах`);
      allUsed.add(t.id);
    });
  });
});

test('300 собранных вариантов без пустых мест и с суммой 24 балла', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 19);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 24);
    assert.equal(new Set(v.map((t) => t.id)).size, 19);
  }
});

test('независимый пересчёт ответов заданий по ключевым типам', () => {
  // №1: 5/6 + 7/12 : 7/2 = 5/6 + 1/6 = 1
  assert.equal(proveritOtvet(TASKS.find((t) => t.id === '1-1'), '1').verno, true);
  // №2: 2^3 * 14^4 / (4^4 * 49^2) = 0.5
  assert.equal(proveritOtvet(TASKS.find((t) => t.id === '2-1'), '0,5').verno, true);
  assert.equal(proveritOtvet(TASKS.find((t) => t.id === '2-1'), '1/2').verno, true);
  // №11: AC = CB, BAC = 40° => внешний при C = 80°
  assert.equal(proveritOtvet(TASKS.find((t) => t.id === '11-1'), '80°').verno, true);
  // №12: параллельные прямые, FMD = 28° => AKM = 152°
  assert.equal(TASKS.find((t) => t.id === '12-1').answer, '152');
  // №14: BAC = 46°, ABC = 78° => ACB = 56°, BCE = 28°
  assert.equal(TASKS.find((t) => t.id === '14-1').answer, '28');
  // №17: [100,105,105,110,110,115,120,125,130,135] => (110+115)/2 = 112.5
  assert.equal(proveritOtvet(TASKS.find((t) => t.id === '17-1'), '112,5').verno, true);
});

test('гибкая проверка ответов (запятая/точка, пробелы, ё/е, порядок цифр в №16)', () => {
  const t16 = TASKS.find((t) => t.id === '16-1');
  assert.equal(proveritOtvet(t16, '2 и 3').verno, true);
  assert.equal(proveritOtvet(t16, '3, 2').verno, true);
  assert.equal(proveritOtvet(t16, '23').verno, true);
  assert.equal(proveritOtvet(t16, '14').verno, false);
  const t2 = TASKS.find((t) => t.id === '2-1');
  assert.equal(proveritOtvet(t2, '  0.5  ').verno, true);
  assert.equal(proveritOtvet(t2, '').pusto, true);
});

test('шкалы перевода баллов по курсам ВПР 2027 (базовый уровень)', () => {
  assert.deepEqual([0, 2, 3, 5, 6, 9, 10, 13].map((x) => ocenkaPoKursu(x, 'alg')), [2, 2, 3, 3, 4, 4, 5, 5]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 7].map((x) => ocenkaPoKursu(x, 'geom')), [2, 3, 3, 4, 4, 5, 5]);
  assert.deepEqual([0, 1, 2, 3, 4].map((x) => ocenkaPoKursu(x, 'stat')), [2, 3, 4, 4, 5]);
  const v = gotovyyVariant(0);
  const full = itogiPoKursam(v, v.map((t) => t.points));
  assert.equal(full.alg.mark, 5);
  assert.equal(full.geom.mark, 5);
  assert.equal(full.stat.mark, 5);
});

test('все SVG-чертежи формируются без тегов path (совместимость с печатью А4)', () => {
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg'), `нет svg в ${t.id}`);
    assert.ok(!/<path\b/i.test(svg), `тег path в ${t.id}`);
    assert.ok(!/NaN|undefined/.test(svg), `NaN/undefined в svg ${t.id}`);
  }
});

test('план подготовки формирует дни и корректно считает разницу дат', () => {
  const res = podgotovkaPoTemam(['7', '12', '17'], '2027-04-20', new Date(2027, 3, 10));
  assert.equal(res.daysLeft, 10);
  assert.equal(res.topics.length, 3);
  assert.ok(res.plan.length >= 3);
});
