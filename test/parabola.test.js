import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ch, drob, grafik, izVershiny, poTochkam, poVershine, razbor, svgP, UTVERZHDENIYA, vvod, zadachaPb, ZADANIYA, zapisV } from '../site/js/engine/parabola.js';

const R = (...K) => razbor(...K.map(vvod)); const sv = (r, k) => r.svoystva.find(([n]) => n === k)?.[1];
test('ввод чисел', () => { assert.deepEqual([vvod('2'), vvod('−0,5'), vvod('1/3'), vvod('-1.25'), vvod(''), vvod('x'), vvod('1/0')], [[2, 1], [-1, 2], [1, 3], [-5, 4], undefined, null, null]); });
test('вершина, корни, свойства', () => {
  const r = R('1', '-4', '3'); assert.equal(r.zapis, 'y = x² − 4x + 3'); assert.equal(sv(r, 'Вершина'), '(2; −1)'); assert.deepEqual(r.kt, ['1', '3']); assert.equal(sv(r, 'y < 0'), '1 < x < 3'); assert.equal(sv(r, 'Вид с вершиной'), 'y = (x − 2)² − 1'); assert.equal(sv(r, 'Убывает'), 'при x ≤ 2'); assert.equal(r.tochki.length, 7);
  const q = R('-1', '1', '-1'); assert.equal(sv(q, 'Вершина'), '(0,5; −0,75)'); assert.deepEqual(q.kt, []); assert.equal(sv(q, 'y > 0'), 'нет таких x'); assert.equal(sv(q, 'y < 0'), 'все x'); assert.equal(q.tochki.length, 6); assert.equal(sv(q, 'Наибольшее значение'), '−0,75 при x = 0,5');
  assert.equal(R('1', '2', '1').kt.length, 1); assert.match(R('1', '0', '-2').shagi.at(-1), /≈ −1,41/); assert.equal(R('1/3', '-1', '0').zapis, 'y = (1/3)x² − x'); assert.throws(() => R('0', '1', '1'), /прямая/);
  for (const [a, b, c] of [[1, 2, 3], [-2, 5, 7], [0.5, -3, 4], [3, 0, -1], [-0.25, 1, 0], [100, 3, 2], [0.01, 5, 1]]) { const w = R(String(a), String(b), String(c)); const m = -b / 2 / a; assert.ok(Math.abs(ch(w.m) - m) < 1e-9); assert.ok(Math.abs(ch(w.n) - (a * m * m + b * m + c)) < 1e-6); assert.doesNotMatch(JSON.stringify([w.shagi, w.svoystva, w.tochki]) + svgP(w), /NaN|undefined|−−|Infinity/); const g = grafik(w); assert.ok(g.h > 50 && g.h <= 111, `${a} ${g.h}`); }
});
test('формула по вершине и по точкам', () => {
  assert.equal(poVershine(...['2', '-1', '0', '3'].map(vvod)).zapis, 'y = x² − 4x + 3'); assert.throws(() => poVershine(...['2', '1', '2', '3'].map(vvod)), /оси симметрии/); assert.throws(() => poVershine(...['2', '1', '3', '1'].map(vvod)), /высоте/);
  const P = (T) => T.map((t) => t.map(vvod)); assert.equal(poTochkam(P([['0', '3'], ['1', '0'], ['3', '0']])).zapis, 'y = x² − 4x + 3'); assert.equal(poTochkam(P([['-1', '6'], ['0', '1'], ['2', '3']])).zapis, 'y = 2x² − 3x + 1'); assert.throws(() => poTochkam(P([['0', '1'], ['1', '2'], ['2', '3']])), /прямой/); assert.throws(() => poTochkam(P([['0', '1'], ['0', '2'], ['2', '3']])), /разными/);
  assert.equal(zapisV([-1, 1], [-3, 1], [0, 1]), 'y = −(x + 3)²'); assert.equal(izVershiny([2, 1], [1, 1], [-3, 1]).zapis, 'y = 2x² − 4x − 1'); assert.equal(drob([1, 2]), '0,5');
});
test('задания', () => { let z = 9; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (const [v] of ZADANIYA) for (let i = 0; i < 150; i += 1) { const q = zadachaPb(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('')); assert.ok(!q.verno('98765')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined|−−/); } assert.equal(UTVERZHDENIYA.length, 16); });
