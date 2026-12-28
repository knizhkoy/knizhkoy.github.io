import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edF, naPlanetah, naVysote, risTela, svgTela, tyazh, UTVERZHDENIYA, ves, zadachaTy, ZADANIYA } from '../site/js/engine/tyazhest.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('сила тяжести F = mg', () => {
  b(tyazh({ m: [5, 'кг'], g: 9.8 }).F, 49); b(tyazh({ m: [500, 'г'], g: 10 }).F, 5); b(tyazh({ F: [700, 'Н'], g: 10 }).m, 70); b(tyazh({ F: [2, 'кН'], g: 10 }).m, 200); const q = tyazh({ m: [50, 'кг'], F: [80, 'Н'] }); assert.equal(q.chto, 'g'); b(q.g, 1.6); assert.match(tyazh({ m: [2, 'т'], g: 10 }).shagi.at(-1), /20 кН/);
  assert.throws(() => tyazh({ g: 10 }), /одно/); assert.throws(() => tyazh({ m: [1, 'кг'], F: [1, 'Н'], g: 10 }), /одно/); assert.throws(() => tyazh({ m: [1, 'кг'] }), /найти g/); assert.equal(edF(490), '490 Н');
});
test('вес, лифт, невесомость', () => {
  b(ves({ m: [60, 'кг'], g: 10 }).P, 600); const v = ves({ m: [60, 'кг'], a: 2, kuda: 'vverh', g: 10 }); b(v.P, 720); b(v.n, 1.2); b(ves({ m: [60, 'кг'], a: 2, kuda: 'vniz', g: 10 }).P, 480); assert.equal(ves({ m: [60, 'кг'], a: 10, kuda: 'vniz', g: 10 }).P, 0); assert.match(ves({ m: [1, 'кг'], a: 9.8, kuda: 'vniz', g: 9.8 }).shagi.at(-1), /невесомость/); assert.throws(() => ves({ m: [60, 'кг'], a: 12, kuda: 'vniz', g: 10 }), /оторвётся/); assert.throws(() => ves({ g: 10 }), /массу/);
});
test('высота и планеты', () => {
  b(naVysote({ h: [6371, 'км'] }).g, 2.45, 1e-3); b(naVysote({ h: [400, 'км'] }).g, 8.68, 0.01); b(naVysote({ h: [8849, 'м'], m: [70, 'кг'] }).F, 684.1, 0.2); assert.doesNotMatch(naVysote({ h: [8849, 'м'], m: [70, 'кг'] }).shagi.join(''), /NaN|undefined|e/); assert.throws(() => naVysote({}), /высоту/); b(naPlanetah(10)[1][2], 16); assert.equal(naPlanetah(1).length, 9);
});
test('чертёж и задания', () => {
  assert.doesNotMatch(svgTela(), /NaN|undefined/); assert.ok(risTela(0, 0, { otv: false }).length < risTela(0, 0).length); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 80; i += 1) { const q = zadachaTy(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
