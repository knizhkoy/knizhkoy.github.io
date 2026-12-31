import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { CONSTANTS, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/ogefiz-dannye.js';
import {
  ballySlovo, gotovyyVariant, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov,
  svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/ogefiz.js';

test('метаданные и структура совпадают со спецификацией (22 задания, 39 баллов, 180 минут)', () => {
  assert.equal(META.taskCount, 22);
  assert.equal(META.part1Count, 16);
  assert.equal(META.part2Count, 6);
  assert.equal(META.maxPoints, 39);
  assert.equal(META.minutes, 180);
  assert.equal(STRUCTURE.length, 22);
  assert.equal(TYPE_ORDER.length, 22);
  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 23);
  assert.equal(p2, 16);
  assert.equal(p1 + p2, 39);
});

test('шкала перевода первичных баллов в отметку (по 2026 году)', () => {
  for (let b = 0; b <= 9; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 10; b <= 19; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 20; b <= 29; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 30; b <= 39; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(40));
});

test('банк заданий: 14 на часть 1, 6 на часть 2, уникальные id, без длинного тире и чужих имён', () => {
  assert.equal(TASKS.length, 16 * 14 + 6 * 6);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const need = Number(tp) <= 16 ? 14 : 6;
    assert.equal(zadaniyaPoTipu(tp).length, need, `номер ${tp}`);
  }
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Даша', 'Юля', 'Женя', 'Иван', 'Анна'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) assert.ok(!raw.includes(nm), `запрещённое имя ${nm} в ${t.id}`);
    if (t.options) {
      assert.equal(t.options.length, 4, `не 4 варианта в ${t.id}`);
      assert.equal(new Set(t.options).size, 4, `дубли вариантов в ${t.id}`);
    }
  }
});

test('8 готовых вариантов и отсутствие повторов части 1 между вариантами', () => {
  assert.equal(VARIANTS.length, 8);
  const p1All = [];
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 22);
    assert.equal(summaBallov(v), 39);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    p1All.push(...v.filter((t) => t.part === 1).map((t) => t.id));
  }
  assert.equal(new Set(p1All).size, 8 * 16);
});

test('300 собранных вариантов: без пустых мест и всегда 39 баллов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 22);
    assert.equal(summaBallov(v), 39);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('нормализация и проверка ответов (запятая/точка, пробелы, частичный балл, часть 2)', () => {
  assert.equal(normOtvet('  2,7 '), '2.7');
  assert.equal(normOtvet('1 200'), '1200');
  assert.equal(normOtvet('−5'), '-5');
  assert.equal(normOtvet('15 Н'), '15');

  const n1 = { kind: 'match', maxPoints: 2, part: 1, answer: '231' };
  assert.equal(proveritOtvet(n1, '231').bally, 2);
  assert.equal(proveritOtvet(n1, '234').bally, 1);
  assert.equal(proveritOtvet(n1, '123').bally, 0);

  const n13 = { kind: 'multi', maxPoints: 2, part: 1, answer: '13' };
  assert.equal(proveritOtvet(n13, '31').bally, 2);
  assert.equal(proveritOtvet(n13, '12').bally, 1);
  assert.equal(proveritOtvet(n13, '24').bally, 0);

  const n17 = { kind: 'open', maxPoints: 3, part: 2, answer: 'опыт' };
  assert.equal(proveritOtvet(n17, 'любой').manual, true);
});

test('независимая физическая проверка расчётов в единицах СИ (№ 5 и № 7)', () => {
  for (const t of zadaniyaPoTipu('5')) {
    if (!t.calc) continue;
    const { formula, a, b } = t.calc;
    let want;
    if (formula === 'speed' || formula === 'density' || formula === 'pressure' || formula === 'power') want = a / b;
    else if (formula === 'gravity' || formula === 'hooke' || formula === 'work' || formula === 'momentum') want = a * b;
    else if (formula === 'hydro') want = (a * CONSTANTS.g * b) / 1000;
    else if (formula === 'archimedes' || formula === 'pe') want = a * CONSTANTS.g * b;
    else if (formula === 'ke') want = (a * b * b) / 2;
    const got = Number(String(t.answer).replace(',', '.'));
    assert.ok(Math.abs(got - want) < 1e-6, `ошибка СИ в ${t.id}: ${got} != ${want}`);
  }
  for (const t of zadaniyaPoTipu('7')) {
    if (!t.calc) continue;
    const { formula, mat, m, dt } = t.calc;
    let want;
    if (formula === 'heat') want = (CONSTANTS.specificHeat[mat].val * m * dt) / 1000;
    else if (formula === 'melt') want = (CONSTANTS.latentFusion[mat].val * m) / 1000;
    else if (formula === 'vapor') want = (CONSTANTS.latentVapor[mat].val * m) / 1000;
    else if (formula === 'fuel') want = (CONSTANTS.fuelHeat[mat].val * m) / 1e6;
    const got = Number(String(t.answer).replace(',', '.'));
    assert.ok(Math.abs(got - want) < 1e-6, `ошибка теплоты в ${t.id}: ${got} != ${want}`);
  }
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
  assert.ok(count >= 25, `рисунков ${count}`);
  for (const t of TASKS) if (!t.svgType) assert.ok(!/на (рисунке|графике|схеме)|по графику/i.test(t.prompt), `обещан рисунок: ${t.id}`);
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(39), '39 баллов');

  const pProf = podgotovkaPoTemam([], 'profile', '2027-06-02', new Date(2026, 11, 31));
  assert.equal(pProf.targetPoints, 26);
  assert.ok(pProf.calendar.length >= 1);
});

test('размер каждого рабочего файла строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/ogefiz-dannye.js',
    'site/js/engine/ogefiz.js',
    'site/js/ogefiz-stranica.js',
    'scripts/lib/ogefiz-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
