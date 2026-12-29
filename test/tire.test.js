import test from 'node:test';
import assert from 'node:assert/strict';
import { MEZHDU, POD, polnoe, pomoshch, PRAVILA, PREDL, SKAZ, UTVERZHDENIYA, VSE, zadachaTire, ZADANIYA } from '../site/js/engine/tire.js';
import { otvetHtml, PRIMERY } from '../site/js/tire-stranica.js';

test('помощник', () => { const d = (...A) => pomoshch(...A).da; assert.deepEqual([d('s', 's', ''), d('n', 'n', ''), d('i', 'i', ''), d('s', 'i', ''), d('s', 's', 'e'), d('i', 'i', 'ne'), d('m', 's', 'e')], Array(7).fill(true)); assert.deepEqual([d('s', 's', 'ne'), d('s', 's', 'kak'), d('m', 's', ''), d('s', 'p', ''), d('s', 's', 'v'), d('s', 's', 'b'), d('k', 's', ''), d('s', 'g', '')], Array(8).fill(false)); for (const [a] of POD) for (const [b] of SKAZ) for (const [c] of MEZHDU) assert.doesNotMatch(otvetHtml(a, b, c), /undefined/); });
test('предложения', () => { assert.deepEqual(Object.keys(PRAVILA), Object.keys(PREDL)); assert.equal(new Set(VSE.map((q) => q.t)).size, VSE.length); for (const q of VSE) { assert.equal(q.t.split(' | ').length, 2, q.t); assert.equal(polnoe(q.t, q.da).includes(' – '), q.da); assert.match(q.t, /[.?]$/); } });
test('примеры и задания', () => { for (const [, t] of PRIMERY) assert.match(otvetHtml(...t.split(';')), /Тире (не )?ставится/); for (const [u] of ZADANIYA) for (let i = 0; i < 400; i++) { const q = zadachaTire(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.ok(!q.verno('абв'), q.vopros); assert.doesNotMatch(q.vopros + q.razbor.join() + (q.spisok ?? []).join(), /undefined|null/); } assert.equal(UTVERZHDENIYA.length, 16); });
