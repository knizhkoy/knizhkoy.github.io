import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprma6-dannye.js';
import {
  gotovyyVariant, normOtvet, ocenkaPoBallam, podgotovkaPoTemam,
  proveritOtvet, sobratVariant, summaBallov, svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprma6.js';

test('структура и банк заданий: 17 типов по 12 уникальных задач', () => {
  assert.equal(TYPE_ORDER.length, 17);
  assert.equal(TASKS.length, 204);
  const ids = new Set();
  for (const tp of TYPE_ORDER) {
    const pool = zadaniyaPoTipu(tp);
    assert.ok(pool.length >= 12, `Тип ${tp}: меньше 12 задач`);
    for (const t of pool) {
      assert.ok(!ids.has(t.id), `Повтор id: ${t.id}`);
      ids.add(t.id);
      assert.ok(t.prompt && t.answer && t.displayAnswer && t.hint && t.steps.length > 0);
    }
  }
  const structSum = STRUCTURE.reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(structSum, META.maxPoints);
});

test('8 готовых вариантов: сумма 22 балла, без повторов', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 17);
    assert.equal(summaBallov(v), 22);
    assert.equal(new Set(v.map((t) => t.id)).size, 17);
  }
});

test('300 собранных вариантов без пустых мест и повторов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 17);
    assert.equal(summaBallov(v), 22);
    assert.equal(new Set(v.map((t) => t.id)).size, 17);
    assert.ok(v.every((t) => t && t.prompt && t.answer));
  }
});

test('шкала перевода баллов в отметку (0–22)', () => {
  for (let b = 0; b <= 5; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 6; b <= 11; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 12; b <= 16; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 17; b <= 22; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(23));
});

test('нормализация и проверка ответов (запятая/точка, пробелы, е/ё)', () => {
  assert.equal(normOtvet('  12,5  '), '12.5');
  assert.equal(normOtvet('12.5.'), '12.5');
  assert.equal(normOtvet('  - 3 / 4 '), '-3/4');
  assert.equal(normOtvet('Ёлка'), 'елка');
  const tDec = TASKS.find((t) => t.type === '2.2');
  assert.equal(proveritOtvet(tDec, tDec.answer.replace(',', '.')).verno, true);
  assert.equal(proveritOtvet(tDec, `  ${tDec.answer}  `).verno, true);
  const tFrac = TASKS.find((t) => t.type === '2.1');
  assert.equal(proveritOtvet(tFrac, tFrac.answer).verno, true);
  assert.equal(proveritOtvet(tFrac, '99999').verno, false);
});

test('выбор ответа в № 10 и № 11: 4 уникальных варианта, баланс позиций 3/3/3/3', () => {
  for (const tp of ['10', '11']) {
    const pool = zadaniyaPoTipu(tp);
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const t of pool) {
      assert.ok(counts[t.answer] !== undefined);
      counts[t.answer] += 1;
      if (t.options) {
        assert.equal(t.options.length, 4);
        assert.equal(new Set(t.options).size, 4);
      }
    }
    assert.deepEqual(counts, { 1: 3, 2: 3, 3: 3, 4: 3 });
  }
});

test('независимый пересчёт ответов для заданий 1, 2.2, 6, 8, 9, 16', () => {
  // Тип 1
  for (const t of zadaniyaPoTipu('1')) {
    const expr = t.prompt.match(/Вычисли:\s*([^.]+)\./)[1].replace(/−/g, '-').replace(/·/g, '*');
    const val = Function(`"use strict"; return (${expr});`)();
    assert.equal(val, Number(t.answer), `Ошибка в ${t.id}: ${expr}`);
  }
  // Тип 2.2
  for (const t of zadaniyaPoTipu('2.2')) {
    const expr = t.prompt.match(/Вычисли:\s*([^.]+)\./)[1].replace(/−/g, '-').replace(/·/g, '*').replace(/,/g, '.');
    const val = Function(`"use strict"; return (${expr});`)();
    assert.ok(Math.abs(val - Number(t.answer.replace(',', '.'))) < 1e-6, `Ошибка в ${t.id}`);
  }
  // Тип 6
  for (const t of zadaniyaPoTipu('6')) {
    const m = t.prompt.match(/выражения\s+([^п]+)при\s+x\s*=\s*(−?\d+)/);
    const xVal = Number(m[2].replace('−', '-'));
    const rawExpr = m[1].trim()
      .replace(/−/g, '-')
      .replace(/\|([^|]+)\|/g, 'Math.abs($1)')
      .replace(/(-?\d+)Math\.abs/g, '$1*Math.abs')
      .replace(/x/g, `(${xVal})`);
    const val = Function(`"use strict"; return (${rawExpr});`)();
    assert.equal(val, Number(t.answer), `Ошибка в ${t.id}: ${rawExpr}`);
  }
  // Тип 8
  for (const t of zadaniyaPoTipu('8')) {
    const m = t.prompt.match(/:\s*(\d+)x\s*([+−])\s*([\d,]+)\s*=\s*([\d,]+)\./);
    const k = Number(m[1]);
    const b = Number(m[3].replace(',', '.')) * (m[2] === '−' ? -1 : 1);
    const c = Number(m[4].replace(',', '.'));
    const x = (c - b) / k;
    assert.ok(Math.abs(x - Number(t.answer.replace(',', '.'))) < 1e-6, `Ошибка в ${t.id}`);
  }
  // Тип 9
  for (const t of zadaniyaPoTipu('9')) {
    const nums = t.prompt.match(/собрали группы:\s+([\d,\s]+)/)[1].split(',').map((s) => Number(s.trim()));
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    assert.equal(avg, Number(t.answer), `Ошибка в ${t.id}`);
  }
  // Тип 16
  for (const t of zadaniyaPoTipu('16')) {
    const m = t.prompt.match(/доме\s+(\d+).*больше\s+(\d+),\s+но\s+меньше\s+(\d+)/);
    const [total, lo, hi] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const ans = Number(t.answer);
    assert.equal(total % ans, 0, `${t.id}: не делится нацело`);
    assert.ok(total / ans > lo && total / ans < hi, `${t.id}: вне границ`);
  }
});

test('SVG-рисунки без NaN/undefined и план подготовки', () => {
  for (const t of TASKS) {
    const s = svgZadaniya(t);
    if (t.svgType) {
      assert.ok(s.startsWith('<svg'));
      assert.ok(!/NaN|undefined|null/.test(s), `Битый SVG в ${t.id}`);
    }
  }
  const p = podgotovkaPoTemam(['1', '5', '12'], '2027-04-20', new Date(2027, 3, 1));
  assert.equal(p.daysLeft, 19);
  assert.ok(p.plan.length > 0 && p.topics.length === 3);
});

test('чистота текста: нет длинного тире, запрещённых фраз, файлы до 300 КБ', () => {
  const files = [
    'site/js/engine/vprma6-dannye.js',
    'site/js/engine/vprma6.js',
    'site/js/vprma6-stranica.js',
  ];
  for (const f of files) {
    const txt = readFileSync(f, 'utf8');
    assert.ok(!txt.includes('—'), `Длинное тире в ${f}`);
    assert.ok(!/за пять минут|за минуту/i.test(txt), `Запрещённая фраза в ${f}`);
    assert.ok(statSync(f).size < 300 * 1024, `Файл больше 300 КБ: ${f}`);
  }
});
