import * as engBio from '../site/js/engine/ogebio.js';
// Тесты ОГЭ по биологии 2027: структура, баланс ответов, варианты, проверка, рацион, план, SVG.
// Тест не читает podklyuchenie.json, sborka/ и dobavit-v-schet.css.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FOOD_TABLE, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/ogebio-dannye.js';
import {
  ballySlovo,
  gotovyyVariant,
  itogVariantBally,
  normOtvet,
  ocenkaPoBallam,
  planPodgotovki,
  proveritOtvet,
  schitatRacion,
  sobratVariant,
  summaBallov,
  svgBiologii,
  zadaniyaPoTipu,
} from '../site/js/engine/ogebio.js';

test('Структура и сумма баллов сходятся со спецификацией (34 + 13 = 47)', () => {
  assert.equal(STRUCTURE.length, 26);
  assert.equal(TYPE_ORDER.length, 26);
  const p1 = STRUCTURE.slice(0, 21).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.slice(21).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 34);
  assert.equal(p2, 13);
  assert.equal(p1 + p2, META.maxPoints);
});

test('Число заданий: >= 14 на каждый номер части 1 и >= 4 на каждый номер части 2', () => {
  for (let i = 1; i <= 21; i++) {
    const arr = zadaniyaPoTipu(String(i));
    assert.ok(arr.length >= 14, `№ ${i}: найдено ${arr.length}`);
  }
  for (let i = 22; i <= 26; i++) {
    const arr = zadaniyaPoTipu(String(i));
    assert.ok(arr.length >= 4, `№ ${i}: найдено ${arr.length}`);
  }
});

test('Варианты выбора: 4 уникальных варианта, без длинного тире и сбалансированные позиции', () => {
  const posCount = { '1': 0, '2': 0, '3': 0, '4': 0 };
  let mcqTotal = 0;
  for (const t of TASKS) {
    const text = JSON.stringify(t);
    assert.equal(text.includes('\u2014'), false, `Длинное тире в задании ${t.id}`);
    assert.ok(t.hint && t.hint.length > 5, `Нет подсказки в ${t.id}`);
    assert.ok(t.fakt && t.fakt.length > 5, `Нет поля fakt в ${t.id}`);
    if (t.options) {
      assert.equal(t.options.length, 4, `Не 4 варианта в ${t.id}`);
      assert.equal(new Set(t.options).size, 4, `Дубли вариантов в ${t.id}`);
      assert.ok(['1', '2', '3', '4'].includes(t.answer), `Неверный номер ответа в ${t.id}`);
      posCount[t.answer] += 1;
      mcqTotal += 1;
    }
  }
  assert.ok(mcqTotal > 0);
  for (const k of ['1', '2', '3', '4']) {
    assert.ok(posCount[k] >= Math.floor(mcqTotal * 0.15), `Перекос позиции ${k}: ${posCount[k]} из ${mcqTotal}`);
  }
});

test('8 готовых вариантов не имеют пустых мест и дают ровно 47 баллов', () => {
  assert.equal(VARIANTS.length, 8);
  const p1Seen = new Set();
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 26);
    assert.equal(summaBallov(v), 47);
    for (const t of v.slice(0, 21)) {
      assert.equal(p1Seen.has(t.id), false, `Повтор ${t.id} в готовых вариантах`);
      p1Seen.add(t.id);
    }
  }
});

test('300 собранных вариантов: без пустот и всегда 47 баллов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 26);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 47);
  }
});

test('Проверка ответа: регистр, пробелы, запятая/точка, е/ё', () => {
  assert.equal(normOtvet('  Ёлка , 1 '), 'елка.1');
  const term = zadaniyaPoTipu('20')[0];
  assert.equal(proveritOtvet(term, `  ${term.answer.toUpperCase()}  `).verno, true);
  assert.equal(proveritOtvet(term, '').pusto, true);
  assert.equal(proveritOtvet(term, 'неверныйответ').verno, false);
});

test('Шкала перевода баллов в отметку (2026 г.)', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(12), 2);
  assert.equal(ocenkaPoBallam(13), 3);
  assert.equal(ocenkaPoBallam(25), 3);
  assert.equal(ocenkaPoBallam(26), 4);
  assert.equal(ocenkaPoBallam(37), 4);
  assert.equal(ocenkaPoBallam(38), 5);
  assert.equal(ocenkaPoBallam(47), 5);
  assert.throws(() => ocenkaPoBallam(48));
});

test('Итог варианта, склонение баллов и план подготовки', () => {
  const v = gotovyyVariant(0);
  const full = v.map((t) => t.points);
  assert.equal(itogVariantBally(v, full), 47);
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(3), '3 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  const p = planPodgotovki('prof', ['1', '2', '3']);
  assert.equal(p.need, 33);
  assert.equal(p.currentPoints, 3);
  assert.equal(p.gap, 30);
  assert.ok(p.gain >= 30);
});

test('Калькулятор рациона и SVG-схемы', () => {
  // гречневая каша (1) + куриная грудка (2) + салат (5) + хлеб (7) = 170+120+95+95 = 480
  const r = schitatRacion([1, 2, 5, 7]);
  assert.equal(r.kcal, 480);
  assert.equal(r.protein, 6 + 24 + 2 + 3);
  assert.equal(r.fat, 3 + 3 + 6 + 1);
  assert.equal(r.carb, 30 + 0 + 8 + 18);
  assert.ok(FOOD_TABLE.length >= 10);
  for (const kind of ['cell', 'flower', 'leaf', 'heart', 'skeleton', 'foodchain']) {
    const svg = svgBiologii(kind, 1);
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));
    assert.equal(/NaN|undefined/.test(svg), false);
  }
});

test('порядок цифр не важен там, где выбирают верные; одна ошибка снимает балл', () => {
  const z = { auto: true, type: '7', points: 2, answer: '135' };
  assert.equal(engBio.proveritOtvet(z, '5 3 1').bally, 2);
  assert.equal(engBio.proveritOtvet(z, '136').bally, 1);
  assert.equal(engBio.proveritOtvet(z, '246').bally, 0);
  assert.equal(engBio.proveritOtvet({ auto: true, type: '11', points: 2, answer: '1212' }, '1211').bally, 1);
  assert.equal(engBio.proveritOtvet({ auto: true, type: '3', points: 1, answer: '14532' }, '14523').bally, 0);
});
