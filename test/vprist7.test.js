import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { GRADE_SCALE, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprist7-dannye.js';
import {
  ballySlovo, gotovyyVariant, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov,
  svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprist7.js';

test('структура совпадает с описанием ВПР 2027 года (10 заданий, 20 баллов, 45 минут)', () => {
  assert.equal(META.year, 2027);
  assert.equal(META.taskCount, 10);
  assert.equal(META.basicCount, 9);
  assert.equal(META.advancedCount, 1);
  assert.equal(META.basicPoints, 17);
  assert.equal(META.advancedPoints, 3);
  assert.equal(META.maxPoints, 20);
  assert.equal(META.minutes, 45);
  assert.equal(STRUCTURE.length, 10);
  assert.equal(TYPE_ORDER.length, 10);
  const bSum = STRUCTURE.filter((r) => r[3] === 'Б').reduce((s, r) => s + Number(r[2]), 0);
  const pSum = STRUCTURE.filter((r) => r[3] === 'П').reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(bSum, 17);
  assert.equal(pSum, 3);
  assert.equal(bSum + pSum, 20);
  assert.equal(STRUCTURE[5][3], 'П');
  assert.equal(STRUCTURE[5][2], 3);
});

test('шкала перевода первичных баллов в отметку строго по ВПР 2027', () => {
  assert.deepEqual(GRADE_SCALE, [[0, 5, '2'], [6, 10, '3'], [11, 15, '4'], [16, 20, '5']]);
  for (let b = 0; b <= 5; b += 1) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 6; b <= 10; b += 1) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 11; b <= 15; b += 1) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 16; b <= 20; b += 1) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(21));
});

test('банк заданий: количество, уникальные id, без длинного тире, все поля заполнены', () => {
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const need = ['1', '4', '8', '9'].includes(tp) ? 12 : 5;
    assert.ok(zadaniyaPoTipu(tp).length >= need, `мало заданий для № ${tp}`);
  }
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && t.fakt, `пустые поля в ${t.id}`);
    assert.ok(Array.isArray(t.steps) && t.steps.length > 0, `нет шагов в ${t.id}`);
  }
});

test('8 готовых вариантов: без повторов заданий, ровно по 20 баллов', () => {
  assert.equal(VARIANTS.length, 8);
  const allIds = [];
  for (let i = 0; i < 8; i += 1) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 10);
    assert.equal(summaBallov(v), 20);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    allIds.push(...v.map((t) => t.id));
  }
  assert.equal(new Set(allIds).size, 8 * 10);
});

test('300 собранных вариантов: без пустых мест и всегда 20 баллов', () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 10);
    assert.equal(summaBallov(v), 20);
    assert.ok(v.every((t) => t && t.id && t.answer));
  }
});

test('нормализация и проверка ответов (№ 1, 4, 8, 9 и развёрнутые)', () => {
  assert.equal(normOtvet('  4 3 1 2 '), '4312');
  assert.equal(normOtvet('Ёлка,  тест'), 'елка.тест');

  const n1 = { kind: 'match', maxPoints: 2, answer: '4312' };
  assert.equal(proveritOtvet(n1, '4312').bally, 2);
  assert.equal(proveritOtvet(n1, '4315').bally, 1);
  assert.equal(proveritOtvet(n1, '1234').bally, 0);

  const n8 = { kind: 'multi', maxPoints: 2, answer: '12' };
  assert.equal(proveritOtvet(n8, '21').bally, 2);
  assert.equal(proveritOtvet(n8, '13').bally, 1);
  assert.equal(proveritOtvet(n8, '1').bally, 1);
  assert.equal(proveritOtvet(n8, '123').bally, 1);
  assert.equal(proveritOtvet(n8, '34').bally, 0);

  const n4 = { kind: 'choice', maxPoints: 1, answer: '3' };
  assert.equal(proveritOtvet(n4, '3').bally, 1);
  assert.equal(proveritOtvet(n4, '2').bally, 0);

  const n6 = { kind: 'open', maxPoints: 3, answer: 'текст' };
  assert.equal(proveritOtvet(n6, 'любой').manual, true);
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
  assert.ok(count >= 40, `ожидалось >= 40 схем, получено ${count}`);
});

test('независимая проверка распределения правильных ответов в № 4 и № 9', () => {
  for (const tp of ['4', '9']) {
    const counts = { '1': 0, '2': 0, '3': 0, '4': 0 };
    for (const t of zadaniyaPoTipu(tp)) counts[t.answer] += 1;
    assert.equal(counts['1'], 3, `№ ${tp} ответ 1`);
    assert.equal(counts['2'], 3, `№ ${tp} ответ 2`);
    assert.equal(counts['3'], 3, `№ ${tp} ответ 3`);
    assert.equal(counts['4'], 3, `№ ${tp} ответ 4`);
  }
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1\u00a0балл');
  assert.equal(ballySlovo(2), '2\u00a0балла');
  assert.equal(ballySlovo(5), '5\u00a0баллов');
  assert.equal(ballySlovo(20), '20\u00a0баллов');
  const plan = podgotovkaPoTemam(['6', '10'], '5', '2027-04-15', new Date(2026, 11, 31));
  assert.equal(plan.targetPoints, 16);
  assert.ok(plan.calendar.length >= 1);
  assert.equal(plan.priority[0].weak, true);
});

test('размер каждого рабочего файла строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/vprist7-dannye.js',
    'site/js/engine/vprist7.js',
    'site/js/vprist7-stranica.js',
    'scripts/lib/vprist7-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
