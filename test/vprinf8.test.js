import test from 'node:test';
import assert from 'node:assert/strict';
import { META, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprinf8-dannye.js';
import {
  gotovyyVariant, itogVariantBally, normOtvet, ocenkaPoBallam,
  perevodChisla, proveritOtvet, sobratVariant, summaBallov, tablicaIstinnosti,
} from '../site/js/engine/vprinf8.js';

const ALLOWED_NAMES = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);

test('структура и количество заданий по каждому типу (не меньше 12)', () => {
  assert.equal(META.maxPoints, 16);
  assert.equal(META.minutes, 90);
  for (const tp of TYPE_ORDER) {
    const cnt = TASKS.filter((t) => t.type === tp).length;
    assert.ok(cnt >= 12, `Тип ${tp}: ожидалось >= 12, получено ${cnt}`);
  }
});

test('нет длинного тире и все поля заполнены', () => {
  const dump = JSON.stringify({ META, TASKS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  for (const t of TASKS) {
    assert.ok(t.id && t.prompt && t.answer !== undefined && t.hint && t.steps.length > 0);
  }
});

test('варианты с выбором ответа: 4 уникальных варианта и сбалансированные позиции', () => {
  for (const tp of ['2', '5', '8']) {
    const list = TASKS.filter((t) => t.type === tp);
    const counts = { '1': 0, '2': 0, '3': 0, '4': 0 };
    for (const t of list) {
      assert.equal(t.options.length, 4, `${t.id}: не 4 варианта`);
      assert.equal(new Set(t.options).size, 4, `${t.id}: есть повторяющиеся варианты`);
      assert.ok(counts[t.answer] !== undefined, `${t.id}: неверный номер ответа ${t.answer}`);
      counts[t.answer] += 1;
      if (tp === '5' && /^[А-ЯЁ]/.test(t.options[0])) {
        for (const n of t.options) assert.ok(ALLOWED_NAMES.has(n), `${t.id}: недопустимое имя ${n}`);
      }
    }
    for (const k of ['1', '2', '3', '4']) {
      assert.ok(counts[k] >= 2, `Тип ${tp}: позиция ${k} встречается только ${counts[k]} раз`);
    }
  }
});

test('пересчёт заданий 1 (перевод чисел) независимым кодом', () => {
  const baseMap = { двоичн: 2, восьмеричн: 8, десятичн: 10, шестнадцатеричн: 16 };
  const detect = (s) => {
    for (const [k, v] of Object.entries(baseMap)) if (s.includes(k)) return v;
    throw new Error(`Не распознано основание: ${s}`);
  };
  for (const t of TASKS.filter((x) => x.type === '1')) {
    const m = /число ([0-9A-F]+) из ([а-я]+) системы счисления в ([а-я]+)/i.exec(t.prompt);
    assert.ok(m, `Не распарсилось условие ${t.id}`);
    const val = parseInt(m[1], detect(m[2]));
    const want = val.toString(detect(m[3])).toUpperCase();
    assert.equal(t.answer, want, `${t.id}: ожидалось ${want}, в данных ${t.answer}`);
  }
});

test('пересчёт заданий 3 и 4 (арифметика в 2, 8, 16) независимым кодом', () => {
  const subToBase = { '₂': 2, '₈': 8, '₁₆': 16 };
  for (const t of TASKS.filter((x) => x.type === '3' || x.type === '4')) {
    const m = /([0-9A-F]+)(₂|₈|₁₆)\s*([+−·:])\s*([0-9A-F]+)(₂|₈|₁₆)/.exec(t.prompt);
    assert.ok(m, `Не распарсилось ${t.id}: ${t.prompt}`);
    const b1 = subToBase[m[2]];
    const b2 = subToBase[m[5]];
    assert.equal(b1, b2);
    const a = parseInt(m[1], b1);
    const c = parseInt(m[4], b2);
    const res = m[3] === '+' ? a + c : m[3] === '−' ? a - c : m[3] === '·' ? a * c : a / c;
    assert.equal(t.answer, res.toString(b1).toUpperCase(), `${t.id}: ошибка в ответе`);
  }
});

test('пересчёт заданий 6 и 10 (таблицы истинности) перебором через tablicaIstinnosti', () => {
  for (const t of TASKS.filter((x) => x.type === '6' || x.type === '10')) {
    const m = /F = ([^.]+)\./.exec(t.prompt);
    assert.ok(m, `Не найдено выражение в ${t.id}`);
    const tt = tablicaIstinnosti(m[1]);
    assert.equal(tt.error, undefined, `${t.id}: ошибка разбора ${tt.error}`);
    const want = t.prompt.includes('выражение истинно') ? tt.trueCount : tt.falseCount;
    assert.equal(Number(t.answer), want, `${t.id}: ожидалось ${want}, в данных ${t.answer}`);
  }
});

test('пересчёт заданий 7 (исполнитель) и 11 (Черепаха)', () => {
  for (const t of TASKS.filter((x) => x.type === '7')) {
    const m = /прибавь (\d+); 2 – умножь на (\d+).*числа (\d+).*программы ([12]+)/.exec(t.prompt);
    assert.ok(m, t.id);
    let x = Number(m[3]);
    for (const ch of m[4]) x = ch === '1' ? x + Number(m[1]) : x * Number(m[2]);
    assert.equal(Number(t.answer), x, t.id);
  }
  for (const t of TASKS.filter((x) => x.type === '11')) {
    const m = /повтори (\d+) \[вперёд\((\d+)\) вправо\((\d+)\)\]/.exec(t.prompt);
    assert.ok(m, t.id);
    assert.equal(Number(m[1]) * Number(m[3]), 360, `${t.id}: фигура не замкнута`);
    assert.equal(Number(t.answer), Number(m[1]) * Number(m[2]), t.id);
  }
});

test('перевод чисел и нормализация ответов', () => {
  const r = perevodChisla('156', 10, 16);
  assert.equal(r.result, '9C');
  const r2 = perevodChisla('9c', 16, 2);
  assert.equal(r2.result, '10011100');
  assert.equal(perevodChisla('102', 2, 10).error !== undefined, true);
  assert.equal(normOtvet('  Ёлка , 12! '), 'елка.12');
  const sample = TASKS[0];
  assert.equal(proveritOtvet(sample, ` ${sample.answer.toLowerCase()} `).verno, true);
});

test('готовые варианты и 300 случайных вариантов: сумма 16 баллов, без пустот', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.equal(summaBallov(v), 16);
    assert.equal(new Set(v.map((t) => t.id)).size, v.length);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 16);
  }
});

test('шкала перевода баллов в отметку и учёт 12.1/12.2', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(4), 2);
  assert.equal(ocenkaPoBallam(5), 3);
  assert.equal(ocenkaPoBallam(9), 3);
  assert.equal(ocenkaPoBallam(10), 4);
  assert.equal(ocenkaPoBallam(13), 4);
  assert.equal(ocenkaPoBallam(14), 5);
  assert.equal(ocenkaPoBallam(16), 5);
  const v = gotovyyVariant(0);
  const sc = v.map((t) => (t.type === '12.1' ? 2 : t.type === '12.2' ? 4 : t.points));
  assert.equal(itogVariantBally(v, sc), 16);
});
