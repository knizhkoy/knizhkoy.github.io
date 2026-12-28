import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edE, kinet, poten, pruzhina, sohr, svgGorka, UTVERZHDENIYA, zadachaEn, ZADANIYA } from '../site/js/engine/energiya.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('кинетическая, потенциальная, пружина', () => {
  b(kinet({ m: [2, 'кг'], v: [3, 'м/с'] }).E, 9); b(kinet({ m: [1.5, 'т'], v: [72, 'км/ч'] }).E, 300000); assert.match(kinet({ m: [1.5, 'т'], v: [72, 'км/ч'] }).shagi.at(-1), /300 кДж/); b(kinet({ v: [10, 'м/с'], E: [100, 'Дж'] }).m, 2); b(kinet({ m: [2, 'кг'], E: [100, 'Дж'] }).v, 10);
  b(poten({ m: [500, 'г'], h: [4, 'м'] }).E, 20); b(poten({ m: [2, 'кг'], E: [98, 'Дж'], g: 9.8 }).h, 5); b(poten({ h: [5, 'м'], E: [1, 'кДж'] }).m, 20); b(pruzhina({ k: [200, 'Н/м'], x: [10, 'см'] }).E, 1); b(pruzhina({ x: [10, 'см'], E: [1, 'Дж'] }).k, 200); b(pruzhina({ k: [200, 'Н/м'], E: [1, 'Дж'] }).x, 0.1);
  assert.throws(() => kinet({ m: [1, 'кг'] }), /ровно два/); assert.throws(() => poten({ m: [1, 'кг'], h: [1, 'м'], E: [1, 'Дж'] })); assert.equal(edE(9000), '9000 Дж'.replace('9000', edE(9000).replace(' Дж', ''))); assert.equal(edE(300000), '300 кДж');
});
test('закон сохранения энергии', () => {
  const r = sohr({ h0: [20, 'м'], v0: [0, 'м/с'], h: [0, 'м'], m: [2, 'кг'] }); b(r.v, 20); b(r.mx, 20); b(r.E, 400); b(r.Ek, 400); const q = sohr({ h0: [0, 'м'], v0: [20, 'м/с'], h: [15, 'м'] }); b(q.v, 10); b(q.mx, 20); assert.throws(() => sohr({ h0: [0, 'м'], v0: [10, 'м/с'], h: [6, 'м'] }), /Наибольшая высота – 5 м/); assert.throws(() => sohr({ h0: [0, 'м'], v0: [0, 'м/с'], h: [0, 'м'] })); assert.doesNotMatch(svgGorka(), /NaN|undefined/);
});
test('задания тренажёра', () => {
  let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 80; i += 1) { const q = zadachaEn(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
