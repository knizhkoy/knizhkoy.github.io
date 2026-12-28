import test from 'node:test';
import assert from 'node:assert/strict';
import { najti, podobny, PODP, dva, derevo, risunok, svysotoy, trapeciya, vnutri, vysota, zadachaPod } from '../site/js/engine/podobie.js';

test('стороны, периметр, площадь и коэффициент', () => {
  const r = najti({ AB: 6, BC: 8, AC: 10, AB1: 9 }); assert.ok(r.polno); assert.deepEqual([r.K.BC1, r.K.AC1, r.K.P1, r.K.S, r.K.S1].map((v) => Math.round(v * 100) / 100), [12, 15, 36, 24, 54]);
  assert.equal(Math.round(najti({ S: 20, S1: 45, AB: 8 }).K.AB1 * 100) / 100, 12); assert.equal(Math.round(najti({ AB: 4, BC: 6, AC: 9, P1: 57 }).K.BC1 * 100) / 100, 18);
  for (const d of [{ AB: 6, AB1: 3, BC: 8, BC1: 5 }, { AB: 1, BC: 2, AC: 5 }, { AB: -1, k: 2 }]) assert.throws(() => najti(d), JSON.stringify(d));
});
test('признаки подобия', () => {
  for (const [v, p, q, n] of [['sss', [4, 6, 8], [12, 6, 9], 3], ['sss', [4, 6, 8], [6, 9, 13], 0], ['sus', [6, 9, 40], [4, 6, 40], 2], ['sus', [4, 6, 50], [9, 7, 50], 0], ['sus', [3, 4, 90], [3, 5, 53.1301], 3], ['uu', [40, 60], [80, 40], 1], ['uu', [40, 60], [70, 40], 0]]) assert.equal(podobny(v, p, q).priznak, n, `${v} ${p} ${q}`);
  assert.throws(() => podobny('uu', [100, 90], [1, 2])); assert.throws(() => podobny('sss', [1, 2, 5], [1, 2, 2]));
});
test('высота к гипотенузе по любым двум величинам', () => { const T = { a: 20, b: 15, c: 25, h: 12, p: 16, q: 9 }; const k = Object.keys(T); for (const x of k) for (const y of k) if (x < y) { const r = vysota({ [x]: T[x], [y]: T[y] }); assert.ok(r.polno, x + y); for (const z of k) assert.ok(Math.abs(r.K[z] - T[z]) < 1e-6, `${x}${y}: ${z} = ${r.K[z]}`); } assert.throws(() => vysota({ a: 5, c: 3 })); });
test('чертежи без мусора, тренажёр принимает свой ответ', () => {
  for (const f of [dva([3, 4, 5], [30, 40, 50]), vnutri(0.4), trapeciya(0.3), svysotoy(9, 16), derevo()]) assert.doesNotMatch(JSON.stringify(risunok(f, f.t.A1 ? PODP([3, 4, 5], [30, 40, 50]) : [['A', 'B', 7, 'C']])), /NaN|undefined|null/);
  for (let u = 0; u <= 6; u++) for (let i = 0; i < 200; i++) { const q = zadachaPod(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor, q.ris ? risunok(...q.ris) : 0]), /undefined|NaN|null/); }
});
