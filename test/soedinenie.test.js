import test from 'node:test';
import assert from 'node:assert/strict';
import { neizv, obshch, rasschitat, razbor, SHEMY, svgShema, uprosti, UTVERZHDENIYA, zadachaSo, ZADANIYA, zapis } from '../site/js/engine/soedinenie.js';
import { shemaHtml } from '../site/js/soedinenie-stranica.js';

const okolo = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} не ${b}`); const R = (t) => obshch(razbor(t));
test('общее сопротивление', () => { for (const [t, r] of [['4 + 6', 10], ['3 | 6', 2], ['2 + 3 | 6', 4], ['2 + (3 || 6)', 4], ['12|(4+2)', 4], ['6 | 6 | 6', 2], ['1 + (2 | (1 + (2 | 2))) + 3', 5], ['4 | (1 + (6 | (2 + 1)) + 1)', 2], ['2,5 Ом + 7.5 Ом', 10], ['((3 // 6))+1', 3]]) okolo(R(t), r); assert.equal(zapis(razbor('2+3|6')), '2 + (3 | 6)'); });
test('запись с ошибкой', () => { for (const t of ['', '5', '2 +', '2 + (3 | 6', '2 + 3)', '2 3', '2 + а', '0 + 3', '-1 + 2', Array(9).fill('1').join('+')]) assert.throws(() => razbor(t), Error, t); });
test('токи и напряжения сходятся по мощности', () => { for (const [t] of [...SHEMY, ['1 + (2 | 3 | (4 + (5 | 6))) + 7']]) { const d = razbor(t); const r = rasschitat(d, { U: 12 }); okolo(r.tab.reduce((s, q) => s + q.p, 0), 12 * r.I); okolo(rasschitat(d, { I: r.I }).U, 12); for (const q of r.tab) okolo(q.u, q.i * q.r); assert.doesNotMatch(r.shagi.join() + svgShema(d, { U: '12 В', amp: '1 А' }) + svgShema(d, { istok: false }), /NaN|undefined/); } assert.throws(() => rasschitat(razbor('1+2'), { U: 1, I: 1 })); assert.equal(uprosti(razbor('2 + (12 | (3 + 1))')).length, 3); assert.match(shemaHtml('2 + (3 | 6)', { U: 12 }), /R = 4 Ом, I = 3 А/); });
test('неизвестный резистор', () => { okolo(neizv('p', 12, 5).r, 7); okolo(neizv('l', 2, 3).r, 6); assert.throws(() => neizv('p', 5, 5)); assert.throws(() => neizv('l', 5, 4)); });
test('задания: свой ответ принимается', () => { for (const [u] of ZADANIYA) for (let k = 0; k < 500; k++) { const q = zadachaSo(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.ok(!q.verno('абв'), q.vopros); assert.ok(q.razbor.every(Boolean)); } assert.equal(UTVERZHDENIYA.length, 12); });
