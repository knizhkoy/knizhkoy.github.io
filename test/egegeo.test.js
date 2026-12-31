import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  META, SCALE_EGE, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS,
  ballySlovo, gotovyyVariant, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov,
  svgZadaniya, testovyyBall, zadaniyaPoTipu,
} from '../site/js/engine/egegeo.js';

test('метаданные и структура совпадают с ege27.txt (29 заданий, 38 баллов, 180 мин)', () => {
  assert.equal(META.taskCount, 29);
  assert.equal(META.part1Count, 21);
  assert.equal(META.part2Count, 8);
  assert.equal(META.maxPoints, 38);
  assert.equal(META.minutes, 180);
  assert.equal(STRUCTURE.length, 29);
  assert.equal(TYPE_ORDER.length, 29);
  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 23);
  assert.equal(p2, 15);
  assert.equal(p1 + p2, 38);
});

test('шкала перевода первичных баллов в тестовые (2026)', () => {
  assert.equal(SCALE_EGE.length, 39);
  assert.equal(testovyyBall(0), 0);
  assert.equal(testovyyBall(9), 37);
  assert.equal(testovyyBall(11), 40);
  assert.equal(testovyyBall(38), 100);
  assert.equal(ocenkaPoBallam(8), 2);
  assert.equal(ocenkaPoBallam(9), 3);
  assert.equal(ocenkaPoBallam(19), 4);
  assert.equal(ocenkaPoBallam(31), 5);
  assert.throws(() => testovyyBall(-1));
  assert.throws(() => testovyyBall(39));
  for (let i = 1; i < SCALE_EGE.length; i++) assert.ok(SCALE_EGE[i] > SCALE_EGE[i - 1], `не растёт на ${i}`);
});

test('банк заданий: 14 на часть 1, 5 на часть 2, без длинного тире и чужих имён', () => {
  assert.equal(TASKS.length, 21 * 14 + 8 * 5);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const need = Number(tp) <= 21 ? 14 : 5;
    assert.equal(zadaniyaPoTipu(tp).length, need, `номер ${tp}`);
  }
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Юля', 'Женя', 'Елена', 'Алексей', 'Сергей'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && t.fakt && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) {
      const re = new RegExp(`(?<![а-яёА-ЯЁ])${nm}(?![а-яёА-ЯЁ])`);
      assert.ok(!re.test(raw), `имя ${nm} в ${t.id}`);
    }
  }
});

test('8 готовых вариантов: без повторов части 1 и всегда 38 баллов', () => {
  assert.equal(VARIANTS.length, 8);
  const p1All = [];
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 29);
    assert.equal(summaBallov(v), 38);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    p1All.push(...v.filter((t) => t.part === 1).map((t) => t.id));
  }
  assert.equal(new Set(p1All).size, 8 * 21);
});

test('300 собранных вариантов: без пустых мест и всегда 38 баллов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 29);
    assert.equal(summaBallov(v), 38);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('нормализация, частичные баллы (№ 5 и № 12) и проверка всех верных ответов', () => {
  assert.equal(normOtvet('  2,7 '), '2.7');
  assert.equal(normOtvet('−5'), '-5');
  assert.equal(normOtvet('Дальний Восток'), 'дальний восток');
  assert.equal(normOtvet('Ёлка'), 'елка');
  assert.equal(normOtvet('23 ч'), '23');

  for (const t of TASKS.filter((x) => x.part === 1)) {
    const r = proveritOtvet(t, t.answer);
    assert.equal(r.bally, t.maxPoints, `не прошёл эталон ${t.id}`);
  }

  const n5 = { kind: 'match', maxPoints: 2, part: 1, answer: '326' };
  assert.equal(proveritOtvet(n5, '326').bally, 2);
  assert.equal(proveritOtvet(n5, '325').bally, 1);
  assert.equal(proveritOtvet(n5, '145').bally, 0);
  assert.equal(proveritOtvet(n5, '3261').bally, 0);

  const n12 = { kind: 'multi', maxPoints: 2, part: 1, answer: '135' };
  assert.equal(proveritOtvet(n12, '513').bally, 2);
  assert.equal(proveritOtvet(n12, '13').bally, 1);
  assert.equal(proveritOtvet(n12, '1345').bally, 1);
  assert.equal(proveritOtvet(n12, '125').bally, 1);
  assert.equal(proveritOtvet(n12, '24').bally, 0);

  const n22 = { kind: 'open', maxPoints: 1, part: 2, answer: 'текст' };
  assert.equal(proveritOtvet(n22, 'ответ').manual, true);
});

test('независимая проверка расчётных задач (№ 14, 15, 16, 24, 25, 28)', () => {
  for (const t of zadaniyaPoTipu('14')) {
    const want = (t.calc.msk + t.calc.diff + 24) % 24;
    assert.equal(Number(t.answer), want, t.id);
  }
  for (const t of zadaniyaPoTipu('15')) {
    const { formula, a, b } = t.calc;
    const want = formula === 'reserves' ? a * b : a / b;
    assert.ok(Math.abs(Number(t.answer) - want) < 1e-6, t.id);
  }
  for (const t of zadaniyaPoTipu('16')) {
    if (t.calc.formula === 'mp_bars') {
      const sIn = t.calc.in.reduce((a, b) => a + b, 0);
      const sOut = t.calc.out.reduce((a, b) => a + b, 0);
      assert.ok(Math.abs(Number(t.answer) - (sIn - sOut)) < 1e-6, t.id);
    } else {
      const op = t.calc.p2 - t.calc.p1;
      assert.equal(Number(t.answer), op - t.calc.ep, t.id);
    }
  }
  for (const t of zadaniyaPoTipu('24')) {
    assert.ok(t.calc.pc1 > t.calc.pc2, t.id);
  }
  for (const t of zadaniyaPoTipu('25')) {
    assert.ok(t.calc.s1 > t.calc.s2, t.id);
  }
  for (const t of zadaniyaPoTipu('28')) {
    if (t.calc.formula === 'meridian') assert.equal(t.calc.dist, t.calc.deg * 111, t.id);
    else assert.equal(t.calc.lon, t.calc.diff_min / 4, t.id);
  }
});

test('все SVG валидны, без ellipse, aria-label, NaN и undefined', () => {
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/<ellipse\b/i.test(svg), `ellipse в ${t.id}`);
    assert.ok(!/aria-label/i.test(svg), `aria-label в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в ${t.id}`);
  }
  assert.ok(count >= 35, `рисунков ${count}`);
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(38), '38 баллов');
  const p = podgotovkaPoTemam(['5', '12', '28'], 72, '2027-06-01', new Date(2026, 11, 31));
  assert.equal(p.targetPrimary, 32);
  assert.ok(p.gain === 6);
  assert.ok(p.calendar.length >= 2);
});

test('размер каждого файла сайта строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/egegeo-dannye-1.js',
    'site/js/engine/egegeo-dannye-2.js',
    'site/js/engine/egegeo.js',
    'site/js/egegeo-stranica.js',
    'scripts/lib/egegeo-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
