import test from 'node:test';
import assert from 'node:assert/strict';
import { IZOTOPY, massovoe, model, modelSvg, PRIMERY, razbor, zadacha, ZADANIYA } from '../site/js/engine/stroenie-atoma.js';
import { atomHtml } from '../site/js/atom-stranica.js';

test('состав атома, изотопа и иона', () => {
  for (const [t, z, n, e, S] of [['натрий', 11, 12, 11, '2,8,1'], ['Cl', 17, 18, 17, '2,8,7'], ['C-14', 6, 8, 6, '2,4'], ['углерод-14', 6, 8, 6, '2,4'], ['14C', 6, 8, 6, '2,4'], ['\u042114', 6, 8, 6, '2,4'], ['Na+', 11, 12, 10, '2,8'], ['S2-', 16, 16, 18, '2,8,8'], ['26', 26, 30, 26, '2,8,14,2'], ['H+', 1, 0, 0, ''], ['уран', 92, 146, 92, '2,8,18,32,21,9,2']]) { const d = razbor(t); assert.deepEqual([d.z, d.n, d.e, d.S.join()], [z, n, e, S], t); }
  assert.equal(razbor('Cl', '37').n, 20);
});
test('элементы 1–20: слоёв столько, каков период', () => { for (let z = 1; z <= 20; z++) { const d = razbor(String(z)); assert.equal(d.S.length, d.period); assert.equal(d.S.reduce((a, b) => a + b), z); assert.equal(d.A, massovoe(z)); } });
test('ошибки во вводе', () => { for (const [t, a] of [['', ''], ['зубр', ''], ['C', '5'], ['C', '90'], ['C', 'x']]) assert.throws(() => razbor(t, a), t + a); assert.match(atomHtml('зубр', ''), /Такого элемента нет/); });
test('рисунок: кружков столько же, сколько частиц', () => { for (const t of ['H', 'He', 'литий', 'кислород', 'кальций', 'железо', 'уран']) { const d = razbor(t); const K = model(d.z, d.n, d.S); const n = (v) => K.filter((k) => k.vid === v).length; assert.equal(n('e'), d.e, t); assert.equal(n('s'), d.S.length, t); if (d.A <= 45) { assert.equal(n('p'), d.z, t); assert.equal(n('n'), d.n, t); } else assert.equal(n('y'), 1, t); assert.match(modelSvg(d), /^<svg/); } });
test('изотопы и примеры', () => { for (const [s, A] of Object.entries(IZOTOPY)) for (const [m] of A) assert.ok(razbor(s, String(m)).n >= 0); for (const t of PRIMERY) assert.match(atomHtml(t, ''), /at-model/, t); });
test('задания: свой ответ принимается', () => { for (const [u] of ZADANIYA) for (let k = 0; k < 300; k++) { const q = zadacha(u); assert.ok(q.verno(q.otvet.split(',')[0]), q.vopros); assert.ok(!q.verno('999')); assert.ok(q.razbor.every(Boolean)); } });
