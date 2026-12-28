import test from 'node:test';
import assert from 'node:assert/strict';
import { chertezh, okno, peresecheniya, razobrat, svoystva, tablica, zadachaG } from '../site/js/engine/grafik.js';

const sv = (t) => { const r = razobrat(t); return JSON.stringify(svoystva(r, okno([r])).S); };
test('свойства прямой, параболы и гиперболы', () => {
  assert.match(sv('y = x^2 - 4x + 3'), /\(2; −1\)/); assert.match(sv('y=2x-3'), /1,5/); assert.match(sv('y = 6/x'), /x ≠ 0|x = 0/);
  assert.deepEqual(peresecheniya(razobrat('y=x^2-2'), razobrat('y=x'), [-10, 10, -8, 8]).map((q) => q.map((v) => Math.round(v * 1e6) / 1e6)), [[-1, -1], [2, 2]]);
});
test('формулы читаются в разной записи, чертёж без мусора', () => {
  for (const t of ['y=2x-3', 'y = x²-5', 'y=√x', 'y=|x-2|', 'y=sin x', 'y=2cos(2x)', 'y=tg x', 'y=log2 x', 'y=2^x', 'x^2+y^2=25', '3x-2y=6', 'x=4', 'y=5', 'f(x)=-x^2+2x', 'y=х/3', 'xy=6', 'y=e^(-x^2)']) { const r = razobrat(t); const o = okno([r]); assert.doesNotMatch(JSON.stringify([chertezh(o, [{ r }], { h: 80 }), svoystva(r, o).S, tablica(r)]), /NaN|undefined|Infinity/, t); }
});
test('ошибки записи', () => { for (const t of ['', 'y=', 'y=2x+', 'y=(x', 'y=ab', 'y=x=2', '|x', 'y=log', 'x^2+y^2=-4', 'x+y', 'y=#']) assert.throws(() => razobrat(t), t); });
test('тренажёр принимает свой ответ', () => { for (let u = 1; u <= 5; u++) for (let i = 0; i < 100; i++) { const q = zadachaG(u); assert.ok(q.verno(q.otvet.replace(/\^\{2\}/g, '^2')), q.otvet); assert.doesNotMatch(JSON.stringify([q.vopros, q.formula, q.otvet, q.razbor]), /undefined|NaN/); } });
