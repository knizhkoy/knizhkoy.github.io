import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { META, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprist6-dannye.js';
import { EUROPE_COAST, proekciya } from '../site/js/engine/vprist6-karta.js';
import {
  ballySlovo, gotovyyVariant, itogVariantBally, normOtvet, ocenkaPoBallam,
  oshibkiPosledovatelnosti, podgotovkaPoTemam, proveritKartu, proveritOtvet,
  sobratVariant, summaBallov, svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprist6.js';

const ALLOWED_SVG_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);

test('структура, баллы по номерам (сумма 17) и не менее 8 заданий на каждый номер', () => {
  assert.equal(META.maxPoints, 17);
  assert.equal(META.minutes, 45);
  assert.equal(META.totalTasks, 9);
  assert.deepEqual(META.scale, [4, 8, 13, 17]);
  const expectedPts = { '1': 2, '2': 1, '3': 2, '4': 1, '5': 2, '6': 3, '7': 2, '8': 1, '9': 3 };
  assert.equal(Object.values(expectedPts).reduce((a, b) => a + b, 0), 17);
  for (const tp of TYPE_ORDER) {
    const pool = zadaniyaPoTipu(tp);
    assert.ok(pool.length >= 8, `Тип ${tp}: ожидалось >= 8, получено ${pool.length}`);
    for (const t of pool) {
      assert.equal(t.points, expectedPts[tp], `${t.id}: неверный балл ${t.points}`);
    }
  }
});

test('нет длинного тире, запрещённых городов/имён, все поля заполнены', () => {
  const dump = JSON.stringify({ META, TASKS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  assert.equal(/\u043a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440/i.test(dump), false, 'Найден запрещённый город');
  const forbiddenNames = ['Маша', 'Саша', 'Дима', 'Вася', 'Паша', 'Аня', 'Даша', 'Юля', 'Настя'];
  const ids = new Set();
  for (const t of TASKS) {
    assert.equal(ids.has(t.id), false, `Повтор id: ${t.id}`);
    ids.add(t.id);
    assert.ok(t.prompt && t.answer && t.displayAnswer && t.hint && t.fakt && t.steps.length > 0, `Пустое поле в ${t.id}`);
    for (const nm of forbiddenNames) {
      assert.equal(t.prompt.includes(nm), false, `${t.id}: найдено имя ${nm}`);
    }
    if (['4', '5'].includes(t.type)) {
      assert.ok(t.prompt.includes('текст составлен для тренировки'), `${t.id}: нет обязательной пометки об учебном тексте`);
    }
    if (!t.auto) {
      assert.ok(Array.isArray(t.criteria) && t.criteria.length >= 3, `Нет критериев в ${t.id}`);
    }
  }
});

test('разнообразие ответов: один ответ не чаще трёх раз на номер', () => {
  for (const tp of ['1', '2', '4', '8']) {
    const counts = new Map();
    for (const t of zadaniyaPoTipu(tp)) {
      const k = String(t.answer);
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    for (const [ans, cnt] of counts.entries()) {
      assert.ok(cnt <= 3, `Тип ${tp}: ответ «${ans}» встречается ${cnt} раз (> 3)`);
    }
  }
});

test('все 8 готовых вариантов суммируются в 17 баллов без повторов заданий между вариантами', () => {
  assert.equal(VARIANTS.length, 8);
  const used = new Set();
  for (let i = 0; i < VARIANTS.length; i += 1) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 9, `Вариант ${i + 1}: не 9 заданий`);
    assert.equal(summaBallov(v), 17, `Вариант ${i + 1}: сумма != 17`);
    for (const t of v) {
      assert.equal(used.has(t.id), false, `Повтор задания ${t.id} в готовых вариантах`);
      used.add(t.id);
    }
  }
});

test('частичные баллы для задания 1 (0 ошибок=2, 1 ошибка=1, >=2 ошибок=0)', () => {
  const t1 = TASKS.find((x) => x.id === 't1-01'); // answer: '3421'
  assert.equal(oshibkiPosledovatelnosti('3421', '3421'), 0);
  assert.deepEqual(proveritOtvet(t1, '3421'), { verno: true, bally: 2, pusto: false, oshibok: 0 });
  assert.deepEqual(proveritOtvet(t1, '3422'), { verno: false, bally: 1, pusto: false, oshibok: 1 });
  assert.deepEqual(proveritOtvet(t1, '342'), { verno: false, bally: 1, pusto: false, oshibok: 1 });
  assert.deepEqual(proveritOtvet(t1, '34219'), { verno: false, bally: 1, pusto: false, oshibok: 1 });
  assert.deepEqual(proveritOtvet(t1, '1234'), { verno: false, bally: 0, pusto: false, oshibok: 4 });
  assert.deepEqual(proveritOtvet(t1, ''), { verno: false, bally: 0, pusto: true });
});

test('проверка всех автопроверяемых ответов (№ 1, 2, 3, 4, 8)', () => {
  for (const t of TASKS.filter((x) => x.auto && !x.mapQuiz)) {
    const res = proveritOtvet(t, t.answer);
    assert.equal(res.verno, true, `${t.id}: правильный ответ не засчитан`);
    assert.equal(res.bally, t.points, `${t.id}: неполный балл`);
  }
  const t8 = TASKS.find((x) => x.id === 't8-01'); // '13'
  assert.equal(proveritOtvet(t8, '31').bally, 1, 'порядок цифр в № 8 не должен влиять');
  assert.equal(proveritOtvet(t8, '12').bally, 0);
});

test('интерактивная контурная карта (№ 3): проверка с допуском 0/1/2', () => {
  const t3 = TASKS.find((x) => x.id === 't3-01');
  const { project } = proekciya(t3.data.view);
  const p1 = project(t3.data.targets[0].lon, t3.data.targets[0].lat);
  const p2 = project(t3.data.targets[1].lon, t3.data.targets[1].lat);
  // 2 попадания в обратном порядке = 2 балла
  assert.equal(proveritKartu(t3, [{ x: p2[0], y: p2[1] }, { x: p1[0], y: p1[1] }]).bally, 2);
  // 1 попадание и 1 промах = 1 балл
  assert.equal(proveritKartu(t3, [{ x: p1[0] + 5, y: p1[1] }, { x: 10, y: 10 }]).bally, 1);
  // 0 попаданий = 0 баллов
  assert.equal(proveritKartu(t3, [{ x: 10, y: 10 }, { x: 20, y: 20 }]).bally, 0);
});

test('SVG: только разрешённые элементы, валидный viewBox и >= 40 точек на материк Европы', () => {
  assert.ok(EUROPE_COAST.length >= 40, `Мало точек контура Европы: ${EUROPE_COAST.length}`);
  for (const t of TASKS.filter((x) => x.svgType)) {
    const svg = svgZadaniya(t, t.mapQuiz ? { showAnswer: false } : {});
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), `${t.id}: невалидный SVG`);
    assert.equal(/NaN|undefined|null/.test(svg), false, `${t.id}: NaN/undefined в SVG`);
    for (const m of svg.matchAll(/<([a-zA-Z]+)\b/g)) {
      assert.ok(ALLOWED_SVG_TAGS.has(m[1]), `${t.id}: запрещённый элемент SVG <${m[1]}>`);
    }
    if (t.mapQuiz) {
      const aria = /aria-label="([^"]*)"/.exec(svg)?.[1] || '';
      for (const tg of t.data.targets) {
        assert.equal(aria.includes(tg.label), false, `${t.id}: ответ ${tg.label} попал в aria-label`);
      }
    }
  }
});

test('шкала отметок 0–4 / 5–8 / 9–13 / 14–17 и ограничение баллов', () => {
  for (let b = 0; b <= 4; b += 1) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 5; b <= 8; b += 1) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 9; b <= 13; b += 1) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 14; b <= 17; b += 1) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(18));
  const v = gotovyyVariant(0);
  assert.equal(itogVariantBally(v, v.map(() => 99)), 17);
  assert.equal(itogVariantBally(v, v.map(() => -3)), 0);
});

test('размер каждого js/mjs файла меньше 300 КБ и сборка 100 случайных вариантов', () => {
  const files = [
    '../site/js/engine/vprist6-dannye.js',
    '../site/js/engine/vprist6-karta.js',
    '../site/js/engine/vprist6-svg.js',
    '../site/js/engine/vprist6.js',
    '../site/js/vprist6-stranica.js',
    '../scripts/lib/vprist6-nabor.mjs',
  ];
  for (const rel of files) {
    const p = new URL(rel, import.meta.url);
    assert.ok(statSync(p).size < 300 * 1024, `Файл ${rel} превышает 300 КБ`);
  }
  for (let s = 1; s <= 100; s += 1) {
    assert.equal(summaBallov(sobratVariant(s)), 17);
  }
});

test('вспомогательные функции: склонение, нормализация, план подготовки', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(17), '17 баллов');
  assert.equal(normOtvet('  Ёлка, 1! '), 'елка.1');
  const p = podgotovkaPoTemam(['1', '3', '7'], '2027-04-20', new Date(2027, 3, 1));
  assert.equal(p.topics.length, 3);
  assert.equal(p.daysLeft, 19);
});
