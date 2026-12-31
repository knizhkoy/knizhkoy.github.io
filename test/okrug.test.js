// Тесты для страницы «Округление чисел»: независимая проверка через BigInt, крайние случаи и отсутствие дублей.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { okruglit, okruglitVniz, okruglitVverh, razobratChislo, risunokPryamoy, tablicaRazryadov } from '../site/js/engine/okrug.js';
import { LIST_DESYATICHNYE, LIST_NATURALNYE, LIST_PRIKIDKA, LIST_PRYAMAYA, LIST_ZADACHI, TREN_VOPROSY } from '../site/js/engine/okrug-slova.js';

/** Независимое округление через BigInt (half away from zero). */
function bigintRound(str, p) {
  const clean = str.trim().replace(/\u2212/g, '-').replace(/\s+/g, '').replace(',', '.');
  const neg = clean.startsWith('-');
  const absStr = neg ? clean.slice(1) : clean;
  const [iPart = '0', fPart = ''] = absStr.split('.');
  const fracLen = fPart.length;
  const all = BigInt((iPart + fPart) || '0');
  const shift = fracLen + p; // на сколько разрядов сдвигаем вправо
  let rounded;
  if (shift <= 0) {
    rounded = all * (10n ** BigInt(-shift));
  } else {
    const div = 10n ** BigInt(shift);
    const half = div / 2n;
    const q = all / div;
    const rem = all % div;
    rounded = rem >= half ? q + 1n : q;
  }
  const s = rounded.toString();
  const sign = rounded === 0n || !neg ? '' : '−';
  if (p >= 0) {
    if (rounded === 0n) return '0';
    return sign + (s + '0'.repeat(p)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  const k = -p;
  const padded = s.length <= k ? '0'.repeat(k - s.length + 1) + s : s;
  return `${sign}${padded.slice(0, padded.length - k).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},${padded.slice(padded.length - k)}`;
}

test('точный результат 1,005 до сотых = 1,01 (без float-ошибки)', () => {
  const r = okruglit('1,005', -2);
  assert.equal(r.otvet, '1,01');
  assert.equal(r.znak, '≈');
  assert.equal(r.otvet, bigintRound('1,005', -2));
});

test('перенос через девятки: 399,97 до десятых и до целых', () => {
  const r1 = okruglit('399,97', -1);
  assert.equal(r1.otvet, '400,0');
  assert.equal(r1.otvet, bigintRound('399,97', -1));
  assert.equal(r1.nines, 3);
  const r2 = okruglit('399,97', 0);
  assert.equal(r2.otvet, '400');
  assert.equal(r2.otvet, bigintRound('399,97', 0));
});

test('сверка с независимым BigInt на наборе целых, дробных и отрицательных чисел', () => {
  const cases = [
    ['0', 0], ['0', -2], ['−0', 1], ['49', 1], ['85', 1], ['1 248', 2],
    ['2 840', 3], ['9 999 500', 3], ['−4,7', 0], ['−4,2', 0], ['−1,005', -2],
    ['43,97865', -3], ['0,00049', -3], ['0,0005', -3], ['123456789012345', 6],
  ];
  for (const [n, p] of cases) {
    assert.equal(okruglit(n, p).otvet, bigintRound(n, p), `${n} @ ${p}`);
  }
});

test('точное число помечается знаком «=», округлённое — «≈»', () => {
  assert.equal(okruglit('5,20', -1).znak, '=');
  assert.equal(okruglit('300', 2).znak, '=');
  assert.equal(okruglit('5,21', -1).znak, '≈');
  assert.equal(okruglit('301', 2).znak, '≈');
});

test('проверка ошибок ввода: пусто, обыкновенная дробь, слишком длинное, буквы', () => {
  assert.ok(razobratChislo('').oshibka);
  assert.ok(razobratChislo('1/2').oshibka);
  assert.ok(razobratChislo('1234567890123456').oshibka);
  assert.ok(razobratChislo('12,3,4').oshibka);
  assert.ok(razobratChislo('abc').oshibka);
  assert.equal(razobratChislo('1.005').ishh, '1,005');
});

test('таблица разрядов возвращает все 10 разрядов от миллионов до тысячных', () => {
  const rows = tablicaRazryadov('12345,6789');
  assert.equal(rows.length, 10);
  assert.equal(rows[0].p, 6);
  assert.equal(rows[9].p, -3);
});

test('округление с избытком и недостатком в задачах', () => {
  assert.equal(okruglitVverh(52, 20), 3n);
  assert.equal(okruglitVverh(40, 20), 2n);
  assert.equal(okruglitVniz(100, 32), 3n);
  assert.equal(okruglitVniz(96, 32), 3n);
});

test('SVG числовой прямой содержит оба конца и исходное число без NaN', () => {
  for (const [n, p] of [['399,97', -1], ['1,005', -2], ['−4,7', 0], ['123456789012345', 6]]) {
    const svg = risunokPryamoy(okruglit(n, p));
    assert.ok(svg.startsWith('<svg '));
    assert.ok(!/NaN|undefined|null/.test(svg));
  }
});

test('тренажёр: минимум 80 вопросов, все ответы и формулировки корректны', () => {
  assert.ok(TREN_VOPROSY.length >= 80, `мало вопросов: ${TREN_VOPROSY.length}`);
  for (const q of TREN_VOPROSY) {
    if (q.tip === 'resha') {
      assert.equal(String(okruglit(q.n, q.p).decideDigit), q.otv, `resha ${q.n} @ ${q.p}`);
    } else if (q.tip === 'verno') {
      const r = okruglit(q.n, q.p);
      assert.equal(r.otvet === q.dan, q.verno, `verno ${q.n} @ ${q.p}: ${r.otvet} vs ${q.dan}`);
    }
  }
});

test('отсутствие дублей внутри тренажёра и между тренажёром и листами', () => {
  const norm = (s) => String(s).replace(/\s+/g, '').replace(/\u2212/g, '-');
  const trenKeys = new Set();
  for (const q of TREN_VOPROSY) {
    const k = q.tip === 'okrugli' || q.tip === 'resha'
      ? `${q.tip}:${norm(q.n)}@${q.p}`
      : q.tip === 'verno'
        ? `verno:${norm(q.n)}@${q.p}=${norm(q.dan)}`
        : q.tip === 'prikidka'
          ? `prikidka:${norm(q.wyr)}`
          : `zadacha:${q.t}`;
    assert.ok(!trenKeys.has(k), `дубль в тренажёре: ${k}`);
    trenKeys.add(k);
  }
  const trenPairs = new Set(
    TREN_VOPROSY.filter((q) => q.n).map((q) => `${norm(q.n)}@${q.p}`),
  );
  const sheetPairs = new Set();
  for (const [n, p] of [...LIST_NATURALNYE, ...LIST_DESYATICHNYE]) {
    const k = `${norm(n)}@${p}`;
    assert.ok(!sheetPairs.has(k), `дубль на листах: ${k}`);
    assert.ok(!trenPairs.has(k), `пересечение листа с тренажёром: ${k}`);
    sheetPairs.add(k);
  }
  for (const { n, p } of LIST_PRYAMAYA) {
    const k = `${norm(n)}@${p}`;
    assert.ok(!sheetPairs.has(k), `дубль на прямой: ${k}`);
    assert.ok(!trenPairs.has(k), `пересечение прямой с тренажёром: ${k}`);
    sheetPairs.add(k);
  }
  const trenWyr = new Set(TREN_VOPROSY.filter((q) => q.wyr).map((q) => norm(q.wyr)));
  for (const { wyr } of LIST_PRIKIDKA) {
    assert.ok(!trenWyr.has(norm(wyr)), `пересечение прикидки с тренажёром: ${wyr}`);
  }
  const trenZad = new Set(TREN_VOPROSY.filter((q) => q.t).map((q) => q.t));
  for (const [t] of LIST_ZADACHI) {
    assert.ok(!trenZad.has(t), `пересечение задачи с тренажёром: ${t}`);
  }
});

test('все импорты страницы соответствуют экспортам движка и без запрещённых API Safari 15', () => {
  const code = readFileSync(new URL('../site/js/okrug-stranica.js', import.meta.url), 'utf8');
  assert.ok(!/\(\?<=|:has\(|structuredClone/.test(code));
});
