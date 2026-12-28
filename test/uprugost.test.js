import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dve, energiya, gruz, guk, PRIMERY, risLin, svgSily, UTVERZHDENIYA, vsvg, zadachaUp, ZADANIYA } from '../site/js/engine/uprugost.js';

const b = (x, y) => assert.ok(Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)), `${x} ≠ ${y}`);
test('закон Гука и груз', () => {
  b(guk({ k: [200, 'Н/м'], x: [4, 'см'] }).F, 8); b(guk({ F: [6, 'Н'], x: [3, 'см'] }).k, 200); b(guk({ F: [2, 'кН'], k: [40, 'кН/м'] }).x, 0.05); b(guk({ k: [5, 'Н/см'], x: [20, 'мм'] }).F, 10); assert.throws(() => guk({ F: [1, 'Н'] }), /две величины/);
  b(gruz({ m: [300, 'г'], k: [100, 'Н/м'], g: 10 }).x, 0.03); b(gruz({ m: [0.5, 'кг'], x: [5, 'см'], g: 10 }).k, 100); b(gruz({ k: [98, 'Н/м'], x: [10, 'см'] }).m, 1); assert.throws(() => gruz({}), /две величины/);
});
test('две пружины и энергия', () => { b(dve({ vid: 'ryadom', k1: 100, k2: 300 }).k, 400); b(dve({ vid: 'drug', k1: 100, k2: 300 }).k, 75); b(energiya({ k: [400, 'Н/м'], x2: [5, 'см'] }).E, 0.5); const r = energiya({ k: [1000, 'Н/м'], x1: [2, 'см'], x2: [4, 'см'] }); b(r.A, 0.6); assert.match(r.shagi.at(-1), /нужно совершить/); assert.match(energiya({ k: [1000, 'Н/м'], x1: [4, 'см'], x2: [2, 'см'] }).shagi.at(-1), /сама совершит/); });
test('рисунок и задания', () => {
  assert.doesNotMatch(svgSily(gruz({ m: [300, 'г'], k: [100, 'Н/м'] })) + vsvg(risLin(0, 0, { l0: 4, l: 6, gruzT: '100 г' }), 80, 80, 'x'), /NaN|undefined/); assert.equal(PRIMERY.length, 5); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 150; i += 1) { const q = zadachaUp(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
