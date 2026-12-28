import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dvizhenie, grafik, padenie, PRIMERY, shag, svgV, UTVERZHDENIYA, zadachaUs, ZADANIYA } from '../site/js/engine/uskorenie.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('любые три величины из пяти', () => {
  for (const P of [{ v0: 2, a: 3, t: 4 }, { v0: 20, a: -4, t: 3 }, { v0: 0, a: 2, t: 5 }]) { const V = { ...P, v: P.v0 + P.a * P.t, s: P.v0 * P.t + (P.a * P.t ** 2) / 2 }; const K = Object.keys(V); for (let i = 0; i < 5; i += 1) for (let j = i + 1; j < 5; j += 1) for (let k = j + 1; k < 5; k += 1) { const q = Object.fromEntries([K[i], K[j], K[k]].map((x) => [x, V[x]])); const r = dvizhenie(q); for (const x of K) b(r[x], V[x], 1e-6); assert.doesNotMatch(r.shagi.join(''), /NaN|undefined|−−/); } }
  assert.match(dvizhenie({ v0: 10, a: -5, t: 4 }).shagi.at(-1), /обратно/); assert.throws(() => dvizhenie({ v0: 1, a: 1 }), /три поля/); assert.throws(() => dvizhenie({ v0: 5, a: -2, s: 100 }), /остановится/); assert.throws(() => dvizhenie({ v0: 5, v: 2, a: 1 }), /не может/); assert.throws(() => dvizhenie({ v0: 5, v: 2, t: 0 }), /больше нуля/);
});
test('свободное падение', () => { b(padenie({ h: 45 }).t, 3); b(padenie({ h: 45 }).v, 30); b(padenie({ t: 2 }).h, 20); b(padenie({ v0: 20 }).h, 20); b(padenie({ v0: 20 }).t, 4); b(padenie({ t: 2, g: 9.8 }).h, 19.6); assert.throws(() => padenie({}), /одно поле/); });
test('график и задания', () => {
  assert.deepEqual([0.7, 1, 2.1, 6, 0.03, 40].map(shag), [1, 1, 5, 10, 0.05, 50]); for (const P of [{ v0: 2, a: 3, t: 4 }, { v0: 10, a: -4, t: 5 }, { v0: 0, a: 0.01, t: 3 }, { v0: -6, a: -2, t: 300 }]) { const g = grafik(dvizhenie(P)); assert.match(g, /^<svg/); assert.doesNotMatch(g, /NaN|undefined/); } assert.equal(grafik({ v0: 0, v: 0, t: 3 }), '');
  assert.doesNotMatch(svgV([{ im: '1', toch: [[0, 2], [6, 10]] }]), /NaN|undefined/); assert.equal(PRIMERY.length, 10); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 150; i += 1) { const q = zadachaUs(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined|−−/); } assert.equal(UTVERZHDENIYA.length, 16);
});
