import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  ballySlovo, gotovyyVariant, META, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, STRUCTURE,
  summaBallov, svgZadaniya, TASKS, TYPE_ORDER, VARIANTS, zadaniyaPoTipu,
} from '../site/js/engine/ogehim.js';

test('метаданные и структура совпадают со спецификацией (23 задания, 38 баллов, 180 минут)', () => {
  assert.equal(META.taskCount, 23);
  assert.equal(META.part1Count, 19);
  assert.equal(META.part2Count, 4);
  assert.equal(META.maxPoints, 38);
  assert.equal(META.minutes, 180);
  assert.equal(STRUCTURE.length, 23);
  assert.equal(TYPE_ORDER.length, 23);
  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 24);
  assert.equal(p2, 14);
  assert.equal(p1 + p2, 38);
});

test('шкала перевода первичных баллов в отметку (шкала 2026 года)', () => {
  for (let b = 0; b <= 9; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 10; b <= 20; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 21; b <= 30; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 31; b <= 38; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(39));
});

test('банк заданий: 14 на часть 1, 6 на часть 2, уникальные id, без длинного тире и чужих имён', () => {
  assert.equal(TASKS.length, 19 * 14 + 4 * 6);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const need = Number(tp) <= 19 ? 14 : 6;
    assert.equal(zadaniyaPoTipu(tp).length, need, `номер ${tp}`);
  }
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Даша', 'Юля', 'Женя'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && t.fakt && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) assert.ok(!raw.includes(nm), `запрещённое слово ${nm} в ${t.id}`);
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
    assert.equal(v.length, 23);
    assert.equal(summaBallov(v), 38);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    p1All.push(...v.filter((t) => t.part === 1).map((t) => t.id));
  }
  assert.equal(new Set(p1All).size, 8 * 19);
});

test('300 собранных вариантов: без пустых мест и всегда 38 баллов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 23);
    assert.equal(summaBallov(v), 38);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('нормализация, проверка всех ответов и частичные баллы', () => {
  assert.equal(normOtvet('  35,0 % '), '35.0');
  assert.equal(normOtvet('1 200 г'), '1200');
  assert.equal(normOtvet('−5'), '-5');

  for (const t of TASKS) {
    const r = proveritOtvet(t, t.answer);
    if (t.part === 2) {
      assert.equal(r.manual, true, t.id);
    } else {
      assert.equal(r.verno, true, `не принят собственный ответ в ${t.id}`);
      assert.equal(r.bally, t.maxPoints, `не полный балл в ${t.id}`);
    }
  }

  const m2 = { kind: 'match', maxPoints: 2, part: 1, answer: '241' };
  assert.equal(proveritOtvet(m2, '241').bally, 2);
  assert.equal(proveritOtvet(m2, '243').bally, 1);
  assert.equal(proveritOtvet(m2, '123').bally, 0);

  const mul = { kind: 'multi', maxPoints: 1, part: 1, answer: '14' };
  assert.equal(proveritOtvet(mul, '41').bally, 1);
  assert.equal(proveritOtvet(mul, '12').bally, 0);
  assert.equal(proveritOtvet(mul, '1, 4').bally, 1);
  assert.equal(proveritOtvet(m2, '2,4,1').bally, 2);
});

test('независимая проверка расчётных задач (№ 18, № 19, № 22)', () => {
  for (const t of zadaniyaPoTipu('18')) {
    const { partMass, mr, expected } = t.calc;
    const want = Math.round(((partMass / mr) * 100) * 10) / 10;
    assert.ok(Math.abs(want - expected) < 1e-6, `${t.id}: ${want} != ${expected}`);
  }
  for (const t of zadaniyaPoTipu('19')) {
    const { partMass, mr, massSub, expected } = t.calc;
    const want = Math.round(((massSub * partMass) / mr) * 10) / 10;
    assert.ok(Math.abs(want - expected) < 1e-6, `${t.id}: ${want} != ${expected}`);
  }
  for (const t of zadaniyaPoTipu('22')) {
    const { mSol, w, M1, ratio, M2, expected } = t.calc;
    const want = Math.round(((mSol * w / M1) * ratio * M2) * 100) / 100;
    assert.ok(Math.abs(want - expected) < 0.05, `${t.id}: ${want} != ${expected}`);
  }
});

test('разнообразие ответов в заданиях с выбором и соответствием', () => {
  for (const tp of ['2', '3', '4', '9', '10', '12', '15', '17']) {
    const uniq = new Set(zadaniyaPoTipu(tp).map((t) => t.answer));
    assert.ok(uniq.size >= 3, `мало разных ответов в № ${tp}: ${uniq.size}`);
  }
});

test('SVG-рисунки содержат только разрешённые примитивы, без aria-label и ellipse', () => {
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/aria-label/i.test(svg), `aria-label в ${t.id}`);
    assert.ok(!/<ellipse\b/i.test(svg), `ellipse в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
    const tags = [...svg.matchAll(/<([a-z]+)\b/gi)].map((m) => m[1].toLowerCase());
    for (const tag of tags) {
      assert.ok(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text'].includes(tag), `запрещённый тег ${tag} в ${t.id}`);
    }
  }
  assert.ok(count >= 4, `рисунков ${count}`);
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(38), '38 баллов');
  const pProf = podgotovkaPoTemam([], 'profile', '2027-06-01', new Date(2026, 11, 31));
  assert.equal(pProf.targetPoints, 27);
  assert.ok(pProf.calendar.length >= 1);
});

test('размер каждого рабочего файла строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/ogehim-dannye.js',
    'site/js/engine/ogehim-zadaniya.js',
    'site/js/engine/ogehim.js',
    'site/js/ogehim-stranica.js',
    'scripts/lib/ogehim-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
