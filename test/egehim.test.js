import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  ATOMIC_MASSES, ballySlovo, gotovyyVariant, META, normOtvet,
  ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet, SCALE_56,
  sobratVariant, STRUCTURE, summaBallov, svgZadaniya, TASKS,
  testovyyBall, TYPE_ORDER, VARIANTS, zadaniyaPoTipu,
} from '../site/js/engine/egehim.js';

test('структура и метаданные соответствуют утверждённой спецификации ФИПИ 2027 (34 задания, 56 баллов, 210 мин)', () => {
  assert.equal(META.taskCount, 34);
  assert.equal(META.part1Count, 28);
  assert.equal(META.part2Count, 6);
  assert.equal(META.maxPoints, 56);
  assert.equal(META.minutes, 210);
  assert.equal(STRUCTURE.length, 34);
  assert.equal(TYPE_ORDER.length, 34);
  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 36);
  assert.equal(p2, 20);
  assert.equal(p1 + p2, 56);
});

test('шкала перевода первичных баллов в тестовые (0..56, по 2026 году)', () => {
  assert.equal(SCALE_56.length, 57);
  assert.equal(testovyyBall(0), 0);
  assert.equal(testovyyBall(11), 36);
  assert.equal(testovyyBall(14), 40);
  assert.equal(testovyyBall(36), 69);
  assert.equal(testovyyBall(56), 100);
  for (let i = 1; i < SCALE_56.length; i += 1) {
    assert.ok(SCALE_56[i] > SCALE_56[i - 1], `шкала не строго возрастает на ${i}`);
  }
  assert.equal(ocenkaPoBallam(10), 2);
  assert.equal(ocenkaPoBallam(11), 3);
  assert.equal(ocenkaPoBallam(26), 4);
  assert.equal(ocenkaPoBallam(39), 5);
  assert.throws(() => testovyyBall(-1));
  assert.throws(() => testovyyBall(57));
});

test('банк заданий: 12 на часть 1, 5 на часть 2, уникальные id, без длинного тире и запрещённых имён', () => {
  assert.equal(TASKS.length, 28 * 12 + 6 * 5);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const need = Number(tp) <= 28 ? 12 : 5;
    assert.equal(zadaniyaPoTipu(tp).length, need, `номер ${tp}`);
  }
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Юля', 'Женя'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && t.fakt && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) {
      assert.ok(!raw.includes(nm), `запрещённое слово ${nm} в ${t.id}`);
    }
  }
});

test('8 готовых вариантов: 34 задания, 56 баллов, без повторов части 1', () => {
  assert.equal(VARIANTS.length, 8);
  const p1All = [];
  for (let i = 0; i < 8; i += 1) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 34);
    assert.equal(summaBallov(v), 56);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    p1All.push(...v.filter((t) => t.part === 1).map((t) => t.id));
  }
  assert.equal(new Set(p1All).size, 8 * 28);
});

test('300 собранных вариантов: без пустых мест и ровно 56 баллов', () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 34);
    assert.equal(summaBallov(v), 56);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('проверка ответов, нормализация, частичные баллы и самооценка части 2', () => {
  assert.equal(normOtvet('  12,5 % '), '12.5');
  assert.equal(normOtvet('1 200 г'), '1200');
  assert.equal(normOtvet('−4'), '-4');

  const m1 = { type: '7', kind: 'match', maxPoints: 2, part: 1, answer: '2143' };
  assert.equal(proveritOtvet(m1, '2143').bally, 2);
  assert.equal(proveritOtvet(m1, '2144').bally, 1);
  assert.equal(proveritOtvet(m1, '1234').bally, 0);
  assert.equal(proveritOtvet(m1, '21435').bally, 0);

  const m6 = { type: '6', kind: 'match', maxPoints: 2, part: 1, answer: '53' };
  assert.equal(proveritOtvet(m6, '53').bally, 2);
  assert.equal(proveritOtvet(m6, '35').bally, 0);
  assert.equal(proveritOtvet(m6, '52').bally, 1);
  assert.equal(proveritOtvet(m6, '534').bally, 0);

  const m12 = { type: '12', kind: 'multi', maxPoints: 1, part: 1, answer: '1245' };
  assert.equal(proveritOtvet(m12, '5421').bally, 1);
  assert.equal(proveritOtvet(m12, '124').bally, 0);

  const p2 = { type: '29', kind: 'open', maxPoints: 2, part: 2, answer: 'уравнение' };
  assert.equal(proveritOtvet(p2, 'любой').manual, true);

  for (const t of TASKS.filter((x) => x.part === 1)) {
    const r = proveritOtvet(t, t.answer);
    assert.equal(r.bally, t.maxPoints, `не проходит собственный ответ для ${t.id}`);
  }
});

test('независимый пересчёт задач № 26, 27, 28, 33, 34 по таблице атомных масс', () => {
  for (const t of zadaniyaPoTipu('26')) {
    const want = (t.calc.m_sol / t.calc.m_tot) * 100;
    const got = Number(String(t.answer).replace(',', '.'));
    assert.ok(Math.abs(got - want) < 0.05, `${t.id}: ${got} != ${want}`);
  }
  for (const t of zadaniyaPoTipu('27')) {
    const n = t.calc.val / t.calc.molar;
    const want = (n / t.calc.coeff) * t.calc.Q;
    const got = Number(String(t.answer).replace(',', '.'));
    assert.ok(Math.abs(got - want) < 0.1, `${t.id}: ${got} != ${want}`);
  }
  for (const t of zadaniyaPoTipu('28')) {
    const n = (t.calc.val * t.calc.pure) / t.calc.m_in;
    const want = n * t.calc.m_out * t.calc.yld;
    const got = Number(String(t.answer).replace(',', '.'));
    assert.ok(Math.abs(got - want) < 0.1, `${t.id}: ${got} != ${want}`);
  }
  for (const t of zadaniyaPoTipu('33')) {
    const c = t.calc;
    const M = c.C * ATOMIC_MASSES.C + c.H * ATOMIC_MASSES.H + (c.O || 0) * ATOMIC_MASSES.O;
    if (c.D_H2) assert.ok(Math.abs(M / 2 - c.D_H2) < 0.5, `${t.id}: D_H2 не сошёлся`);
  }
  assert.ok(zadaniyaPoTipu('34').length === 5);
});

test('проверка баланса атомов в уравнениях части 2 (№ 29 и № 30)', () => {
  for (const num of ['29', '30']) {
    for (const t of zadaniyaPoTipu(num)) {
      assert.ok(Array.isArray(t.equations) && t.equations.length === 2, `нет баланса в ${t.id}`);
      const [lhs, rhs] = t.equations;
      assert.deepEqual(lhs, rhs, `нарушен баланс атомов в ${t.id}`);
    }
  }
});

test('разнообразие ответов в заданиях на соответствие', () => {
  const matchTasks = TASKS.filter((t) => ['8', '14', '15', '24'].includes(t.type));
  const uniqueAnswers = new Set(matchTasks.map((t) => t.answer));
  assert.ok(uniqueAnswers.size >= 12, `слишком мало разных ответов: ${uniqueAnswers.size}`);
  const mono = matchTasks.filter((t) => t.answer === '1234').length;
  assert.ok(mono < 5, `слишком много ответов 1234: ${mono}`);
});

test('SVG-схемы валидны: только разрешённые теги, без aria-label и мусора', () => {
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/aria-label/i.test(svg), `aria-label в ${t.id}`);
    assert.ok(!/<ellipse\b/i.test(svg), `ellipse в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
  }
  assert.ok(count >= 6, `рисунков ${count}`);
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(56), '56 баллов');
  const p = podgotovkaPoTemam(['6', '34'], 80, '2027-06-04', new Date(2026, 11, 31));
  assert.equal(p.targetTestScore, 80);
  assert.equal(p.targetPrimary, 45);
  assert.ok(p.calendar.length === 8);
});

test('размер каждого файла сайта строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/egehim-dannye.js',
    'site/js/engine/egehim-dannye2.js',
    'site/js/engine/egehim.js',
    'site/js/egehim-stranica.js',
    'scripts/lib/egehim-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
