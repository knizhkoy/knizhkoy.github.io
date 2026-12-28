import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cvet, luch, okr, pokazatel, polnoe, predel, ris, SREDY, svgLuch, UTVERZHDENIYA, volna, vsvg, zadachaPs, ZADANIYA } from '../site/js/engine/prelom.js';

const b = (x, y, t = 0.05) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('закон преломления и полное отражение', () => {
  b(luch({ n1: 1, n2: 1.5, a: 30 }).b, 19.47); b(luch({ n1: 1, n2: 1.33, a: 60 }).b, 40.63); b(luch({ n1: 1.33, n2: 1, a: 30 }).b, 41.68); assert.equal(luch({ n1: 1.5, n2: 1, a: 50 }).b, null); assert.match(luch({ n1: 1.5, n2: 1, a: 50 }).shagi.join(), /весь отражается/); assert.equal(luch({ n1: 1, n2: 1.5, a: 0 }).b, 0); assert.throws(() => luch({ n1: 1, n2: 1.5, a: 95 }), /от 0 до 90/);
  b(polnoe({ n1: 1.33, n2: 1 }).p, 48.75); b(polnoe({ n1: 2.42, n2: 1 }).p, 24.41); assert.throws(() => polnoe({ n1: 1, n2: 1.5 }), /отражения здесь нет/); assert.equal(predel(1, 1.5), null);
});
test('показатель, скорость и цвет', () => { const r = pokazatel({ a: 45, b: 28.1 }); b(r.n, 1.5, 0.01); assert.equal(r.sreda, 'стекло'); assert.throws(() => pokazatel({ a: 20, b: 40 }), /меньше 1/); b(volna({ n: 1.5 }).v, 200000); const v = volna({ n: 1.5, dl: 600 }); b(v.l, 400); b(v.nu, 500); assert.equal(cvet(600), 'оранжевый'); assert.equal(cvet(700), 'красный'); assert.match(cvet(300), /ультра/); assert.equal(okr(1.33), '1,33'); assert.equal(SREDY.length, 8); });
test('чертёж и задания', () => {
  for (const a of [0, 10, 45, 80]) for (const n of [1, 1.5]) assert.doesNotMatch(svgLuch(luch({ n1: 1.33, n2: n, a }), 'вода', 'стекло'), /NaN|undefined|Infinity/); assert.doesNotMatch(vsvg(ris(0, 0, 60, 60, { a: 40 }), 60, 60, 'x'), /NaN|undefined/); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 150; i += 1) { const q = zadachaPs(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
