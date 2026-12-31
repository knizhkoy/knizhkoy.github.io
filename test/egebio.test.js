import assert from 'node:assert/strict';
import test from 'node:test';
import { statSync } from 'node:fs';
import {
  GENETIC_CODE, META, SCALE_2026, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS,
  ballySlovo, compDnaToMrna, gotovyyVariant, hardyWeinberg, mrnaToProtein,
  ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet, sobratVariant,
  summaBallov, svgZadaniya, testovyyBall, zadaniyaPoTipu,
} from '../site/js/engine/egebio.js';

test('структура и метаданные совпадают со спецификацией ege27.txt (28 заданий, 57 баллов, 235 минут)', () => {
  assert.equal(META.taskCount, 28);
  assert.equal(META.part1Count, 21);
  assert.equal(META.part2Count, 7);
  assert.equal(META.maxPoints, 57);
  assert.equal(META.minutes, 235);
  assert.equal(STRUCTURE.length, 28);
  assert.equal(TYPE_ORDER.length, 28);

  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + r[2], 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + r[2], 0);
  assert.equal(p1, 35);
  assert.equal(p2, 22);
  assert.equal(p1 + p2, 57);

  const t21 = STRUCTURE.find((r) => r[0] === '21');
  const t26 = STRUCTURE.find((r) => r[0] === '26');
  assert.equal(t21[2], 1, '№ 21 в 2027 году даёт 1 балл');
  assert.equal(t26[2], 4, '№ 26 в 2027 году даёт 4 балла');
});

test('шкала перевода баллов 0–57 монотонна и соответствует порогам 2026 года', () => {
  assert.equal(SCALE_2026.length, 58);
  assert.equal(testovyyBall(0), 0);
  assert.equal(testovyyBall(15), 36);
  assert.equal(testovyyBall(17), 40);
  assert.equal(testovyyBall(57), 100);
  for (let i = 1; i < SCALE_2026.length; i += 1) {
    assert.ok(SCALE_2026[i] > SCALE_2026[i - 1], `не монотонна на ${i}`);
  }
  assert.equal(ocenkaPoBallam(14), 2);
  assert.equal(ocenkaPoBallam(15), 3);
  assert.equal(ocenkaPoBallam(29), 4);
  assert.equal(ocenkaPoBallam(46), 5);
  assert.throws(() => testovyyBall(-1));
  assert.throws(() => testovyyBall(58));
});

test('банк заданий: количество, уникальные id, без длинного тире, без запрещённых имён и городов', () => {
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const cnt = zadaniyaPoTipu(tp).length;
    const minNeed = Number(tp) <= 21 ? 14 : 5;
    assert.ok(cnt >= minNeed, `в номере ${tp} всего ${cnt} заданий, нужно ≥ ${minNeed}`);
  }
  const forbiddenNames = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Юля', 'Женя'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && Array.isArray(t.steps) && t.steps.length > 0 && t.fakt, `пустое поле в ${t.id}`);
    for (const bad of forbiddenNames) {
      assert.ok(!raw.includes(bad), `запрещённое слово ${bad} в ${t.id}`);
    }
    if (t.options) {
      assert.equal(new Set(t.options).size, t.options.length, `дубли вариантов в ${t.id}`);
    }
  }
});

test('проверка всех эталонных ответов части 1 и нормализация ввода', () => {
  for (const t of TASKS.filter((x) => x.auto)) {
    const r = proveritOtvet(t, t.answer);
    assert.equal(r.points, t.maxPoints, `эталон не засчитан в ${t.id}`);
    assert.equal(r.status, 'full');
  }
  const t1 = zadaniyaPoTipu('1')[0]; // генетика
  assert.equal(proveritOtvet(t1, '  ГЕНЕТИКА ').points, 1);
  const t4 = zadaniyaPoTipu('4').find((x) => x.answer.includes(','));
  if (t4) {
    assert.equal(proveritOtvet(t4, t4.answer.replace(',', '.')).points, 1);
  }
});

test('частичные баллы по правилам спецификации ege27.txt', () => {
  // ordered2 (№ 6)
  const t6 = zadaniyaPoTipu('6')[0];
  const ans6 = t6.answer;
  const oneWrong6 = (ans6[0] === '1' ? '2' : '1') + ans6.slice(1);
  const twoWrong6 = (ans6[0] === '1' ? '2' : '1') + (ans6[1] === '1' ? '2' : '1') + ans6.slice(2);
  assert.equal(proveritOtvet(t6, oneWrong6).points, 1);
  assert.equal(proveritOtvet(t6, twoWrong6).points, 0);
  assert.equal(proveritOtvet(t6, `${ans6}1`).points, 0);

  // set2 (№ 7): порядок не важен
  const t7 = zadaniyaPoTipu('7')[0];
  const rev7 = [...t7.answer].reverse().join('');
  assert.equal(proveritOtvet(t7, rev7).points, 2);
  assert.equal(proveritOtvet(t7, t7.answer.slice(0, 2)).points, 1);
  const extraDigit = ['1', '2', '3', '4', '5', '6'].find((d) => !t7.answer.includes(d));
  assert.equal(proveritOtvet(t7, `${t7.answer}${extraDigit}`).points, 1);

  // seq2 (№ 8): до 2 ошибок = 1 балл; лишний символ снижает на 1
  const t8 = zadaniyaPoTipu('8')[0];
  const swapped8 = t8.answer[1] + t8.answer[0] + t8.answer.slice(2);
  assert.equal(proveritOtvet(t8, swapped8).points, 1);
  assert.equal(proveritOtvet(t8, `${t8.answer}9`).points, 1);
});

test('независимый пересчёт задач по биосинтезу, Чаргаффу и Харди–Вайнбергу', () => {
  assert.equal(Object.keys(GENETIC_CODE).length, 64);
  const mrna1 = compDnaToMrna('ТАЦАТГГЦЦТТЦААГ');
  assert.equal(mrna1, 'АУГУАЦЦГГААГУУЦ');
  assert.equal(mrnaToProtein(mrna1), 'Мет-Тир-Арг-Лиз-Фен');

  const mrna2 = compDnaToMrna('ТАЦЦЦТГААТГГГТА');
  assert.equal(mrna2, 'АУГГГАЦУУАЦЦЦАУ');
  assert.equal(mrnaToProtein(mrna2), 'Мет-Гли-Лей-Тре-Гис');

  const mrna3 = compDnaToMrna('ТАЦГТГЦЦГАААТТГ');
  assert.equal(mrna3, 'АУГЦАЦГГЦУУУААЦ');
  assert.equal(mrnaToProtein(mrna3), 'Мет-Гис-Гли-Фен-Асн');

  // Проверка Харди–Вайнберга (q² = 0,09)
  const hw = hardyWeinberg(0.09);
  assert.equal(hw.q, 0.3);
  assert.equal(hw.p, 0.7);
  assert.equal(hw.pq2, 0.42);
  assert.ok(Math.abs(hw.p2 + hw.pq2 + hw.q2 - 1) < 1e-6);

  // Проверка Чаргаффа в № 3
  assert.equal(zadaniyaPoTipu('3')[3].answer, '32'); // A=18 -> G=32
  assert.equal(zadaniyaPoTipu('3')[4].answer, '21'); // C=29 -> T=21
});

test('8 готовых вариантов без повторов части 1 и 300 собранных вариантов без пустых мест', () => {
  assert.equal(VARIANTS.length, 8);
  const usedP1 = new Set();
  for (let i = 0; i < 8; i += 1) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 28);
    assert.equal(v.reduce((s, t) => s + t.maxPoints, 0), 57);
    const fullAns = Object.fromEntries(v.filter((t) => t.auto).map((t) => [t.id, t.answer]));
    const fullSelf = Object.fromEntries(v.filter((t) => !t.auto).map((t) => [t.id, t.maxPoints]));
    const sum = summaBallov(v, fullAns, fullSelf);
    assert.equal(sum.total, 57);
    assert.equal(sum.testScore, 100);
    for (const t of v.filter((x) => x.auto)) {
      assert.ok(!usedP1.has(t.id), `повтор ${t.id} в готовом варианте ${i + 1}`);
      usedP1.add(t.id);
    }
  }
  for (let seed = 1; seed <= 300; seed += 1) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 28);
    assert.ok(v.every(Boolean));
    assert.equal(new Set(v.map((t) => t.id)).size, 28);
    assert.equal(v.reduce((s, t) => s + t.maxPoints, 0), 57);
  }
});

test('разнообразие ответов в заданиях с выбором и рисунками', () => {
  for (const tp of ['5', '9', '13']) {
    const answers = new Set(zadaniyaPoTipu(tp).map((t) => t.answer));
    assert.ok(answers.size >= 3, `мало разных ответов в № ${tp}`);
  }
  const plan = podgotovkaPoTemam(80, ['27', '28']);
  assert.equal(plan.neededPrimary, 45);
  assert.ok(plan.order[0].num === '27' || plan.order[0].num === '28');
  assert.equal(ballySlovo(1), '1\u00a0балл');
  assert.equal(ballySlovo(2), '2\u00a0балла');
  assert.equal(ballySlovo(5), '5\u00a0баллов');
});

test('SVG-схемы содержат только разрешённые элементы без ellipse и aria-label', () => {
  const types = ['cell_plant', 'mitosis', 'flower', 'leaf', 'fungus', 'heart', 'reflex', 'eye'];
  for (const tp of types) {
    const svg = svgZadaniya(tp);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `некорректный svg ${tp}`);
    assert.ok(!svg.includes('<ellipse'), `ellipse в ${tp}`);
    assert.ok(!svg.includes('aria-label'), `aria-label в ${tp}`);
    assert.ok(!/[А-Яа-яЁё]/.test(svg), `подсказка кириллицей на рисунке ${tp}`);
  }
});

test('размер каждого файла данных и движка меньше 300 КБ', () => {
  const files = [
    'site/js/engine/egebio.js',
    'site/js/engine/egebio-dannye-1.js',
    'site/js/engine/egebio-dannye-2.js',
    'site/js/egebio-stranica.js',
  ];
  for (const f of files) {
    const sz = statSync(f).size;
    assert.ok(sz < 300 * 1024, `${f} больше 300 КБ: ${sz}`);
  }
});
