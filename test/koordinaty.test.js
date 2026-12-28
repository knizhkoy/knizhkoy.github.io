import test from 'node:test';
import assert from 'node:assert/strict';
import { chetvert, okno, para, razobrat, RISUNKI, risunok, UTVERZHDENIYA, vPervuyu, vseTochki, vText, zadacha, ZADANIYA } from '../site/js/engine/koordinaty.js';
import { listRisunka } from '../site/js/engine/koordinaty-list.js';
import { opis, svgPole } from '../site/js/koordinaty-stranica.js';

test('рисунки: целые точки в границах, текст читается обратно', () => {
  assert.equal(new Set(RISUNKI.map((r) => r.id)).size, 22);
  for (const r of RISUNKI) { for (const q of vseTochki(r).flat()) assert.ok(Number.isInteger(q) && q >= -9 && q <= 10, r.id); const o = razobrat(vText(r)); assert.deepEqual([o.L, o.T], [r.L, r.T], r.id); const v = vPervuyu(r); assert.equal(Math.min(...vseTochki(v).flat()), 1, r.id); for (const A of r.L) for (let i = 1; i < A.length; i++) assert.notDeepEqual(A[i], A[i - 1], r.id); }
});
test('ввод точек', () => {
  for (const [t, L, T] of [['(2;3) (−1; 4)', [[[2, 3], [-1, 4]]], []], ['2; 3', [], [[2, 3]]], ['(1,5; 2) (0; -7)', [[[1.5, 2], [0, -7]]], []], ['A(2;3) B(4;5)', [[[2, 3], [4, 5]]], []], ['(1;1) (2;2)\nточки: (3;3) (4;4)', [[[1, 1], [2, 2]]], [[3, 3], [4, 4]]]]) { const r = razobrat(t); assert.deepEqual([r.L, r.T], [L, T], t); }
  for (const t of ['', 'абв', '(2;)', '(500;1)']) assert.throws(() => razobrat(t), t);
});
test('четверти и окно', () => {
  for (const [p, t] of [[[1, 1], 'I четверть'], [[-1, 1], 'II четверть'], [[-1, -1], 'III четверть'], [[1, -1], 'IV четверть'], [[0, 5], 'на оси y'], [[5, 0], 'на оси x'], [[0, 0], 'начало координат']]) assert.equal(chetvert(p).t, t);
  assert.equal(para([-1.5, 0]), '(−1,5; 0)'); assert.deepEqual(okno({ L: [], T: [[2, 3]] }, 9), [-10, 10, -10, 10]); assert.deepEqual(okno(risunok('zayac'), 9), [-10, 10, -10, 11]);
});
test('чертёж и лист', () => { const r = risunok('kot'); assert.match(svgPole(r, okno(r, 9), { tochki: true }), /^<svg class="kp-ris"/); assert.match(opis(r), /Точек: 32, линий: 6/); for (const q of RISUNKI) for (const o of [false, true]) { const L = listRisunka(q, q.n, o); assert.ok(L.length > 10); assert.ok(L.filter((e) => e.t).every((e) => e.y < 292 && e.y > 5), q.id); } assert.throws(() => listRisunka({ L: [Array.from({ length: 600 }, (_, i) => [i % 90, -80])], T: [] }, 'x', false), /много/); });
test('задания: свой ответ принимается', () => { for (const [u] of ZADANIYA) for (let k = 0; k < 400; k++) { const q = zadacha(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.ok(!q.verno('99; 99'), q.vopros); assert.ok(q.razbor.every(Boolean)); } assert.equal(UTVERZHDENIYA.length, 12); });
