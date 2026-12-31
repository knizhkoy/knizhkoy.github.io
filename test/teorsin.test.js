// Проверки движка и вопросов «Теорема синусов». Независимая проверка по теореме косинусов и формуле Герона.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reshit, sinStr, svgTreug, svgVpisannyy } from '../site/js/engine/teorsin.js';
import { KATEGORII, VOPROSY } from '../site/js/engine/teorsin-slova.js';

const RAD = Math.PI / 180;
const approx = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test('точные синусы табличных углов с корнями', () => {
  assert.equal(sinStr(30), '1/2');
  assert.equal(sinStr(45), '√2/2');
  assert.equal(sinStr(60), '√3/2');
  assert.equal(sinStr(90), '1');
  assert.equal(sinStr(120), '√3/2');
  assert.equal(sinStr(135), '√2/2');
  assert.equal(sinStr(150), '1/2');
});

test('saa: классический 30°-60°-90° и проверка по Герону и косинусам', () => {
  const r = reshit('saa', { a: '10', A: '30', B: '60' });
  assert.equal(r.kolvo, 1);
  const t = r.resheniya[0];
  approx(t.C, 90);
  approx(t.b, 10 * Math.sqrt(3));
  approx(t.c, 20);
  approx(t.R, 10);
  // Независимая проверка площади через формулу Герона
  const p = (t.a + t.b + t.c) / 2;
  const sGeron = Math.sqrt(p * (p - t.a) * (p - t.b) * (p - t.c));
  approx(t.S, sGeron);
  // Проверка c² = a² + b² − 2ab cos C
  approx(t.c ** 2, t.a ** 2 + t.b ** 2 - 2 * t.a * t.b * Math.cos(t.C * RAD));
});

test('ssa: два решения (острый и тупой угол B)', () => {
  const r = reshit('ssa', { a: '7', A: '30', b: '10' });
  assert.equal(r.kolvo, 2);
  const [t1, t2] = r.resheniya;
  assert.ok(t1.B < 90 && t2.B > 90);
  approx(t1.B + t2.B, 180);
  for (const t of [t1, t2]) {
    approx(t.A + t.B + t.C, 180);
    // Независимая проверка: a² = b² + c² − 2bc cos A
    approx(t.a ** 2, t.b ** 2 + t.c ** 2 - 2 * t.b * t.c * Math.cos(t.A * RAD));
    approx(t.R, t.a / (2 * Math.sin(t.A * RAD)));
  }
});

test('ssa: одно решение при прямом угле (a = b sin A)', () => {
  const r = reshit('ssa', { a: '5', A: '30', b: '10' });
  assert.equal(r.kolvo, 1);
  approx(r.resheniya[0].B, 90);
  approx(r.resheniya[0].C, 60);
  approx(r.resheniya[0].c, 5 * Math.sqrt(3));
});

test('ssa: ни одного решения (a < b sin A)', () => {
  const r = reshit('ssa', { a: '4', A: '30', b: '10' });
  assert.equal(r.kolvo, 0);
  assert.ok(r.oshibka && r.oshibka.includes('нет'));
});

test('ssa: ни одного решения при тупом угле A и a <= b', () => {
  const r = reshit('ssa', { a: '7', A: '120', b: '10' });
  assert.equal(r.kolvo, 0);
  assert.ok(r.oshibka.includes('не острый'));
});

test('неверный ввод: ноль, минус, пусто, сумма углов >= 180°, дробь через запятую и слэш', () => {
  assert.ok(reshit('saa', { a: '', A: '30', B: '60' }).oshibka);
  assert.ok(reshit('saa', { a: '-5', A: '30', B: '60' }).oshibka);
  assert.ok(reshit('saa', { a: '0', A: '30', B: '60' }).oshibka);
  assert.ok(reshit('saa', { a: '10', A: '100', B: '80' }).oshibka);
  assert.ok(reshit('saa', { a: '99999999', A: '30', B: '60' }).oshibka);
  // Дробь через запятую и слэш работает без ошибок
  const r1 = reshit('saa', { a: '7,5', A: '30', B: '90' });
  approx(r1.resheniya[0].b, 15);
  const r2 = reshit('saa', { a: '15/2', A: '30', B: '90' });
  approx(r2.resheniya[0].b, 15);
});

test('SVG-чертежи не содержат NaN или undefined', () => {
  const r = reshit('saa', { a: '8', A: '35', B: '65' });
  const s1 = svgTreug(r.resheniya[0], { pokazR: true });
  const s2 = svgVpisannyy();
  assert.ok(s1.startsWith('<svg') && !/NaN|undefined|null/.test(s1));
  assert.ok(s2.startsWith('<svg') && !/NaN|undefined|null/.test(s2));
});

test('тренажёр: >= 60 уникальных вопросов во всех 6 категориях', () => {
  assert.ok(VOPROSY.length >= 60, `ожидалось >= 60, сейчас ${VOPROSY.length}`);
  const teksty = VOPROSY.map((q) => q.vopros);
  assert.equal(new Set(teksty).size, VOPROSY.length, 'есть повторяющиеся вопросы');
  const kateg = new Set(KATEGORII.map(([k]) => k).filter((k) => k !== 'vse'));
  for (const k of kateg) {
    assert.ok(VOPROSY.filter((q) => q.tip === k).length >= 8, `мало вопросов в ${k}`);
  }
  for (const q of VOPROSY) {
    assert.equal(q.v.filter((x) => x.verno).length, 1, `не ровно 1 верный ответ: ${q.vopros}`);
  }
});
