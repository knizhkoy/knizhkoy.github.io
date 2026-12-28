import { test } from 'node:test';
import assert from 'node:assert/strict';
import { balans, edQ, nagrev, perehod, st10, svgGraf, UTVERZHDENIYA, voda, vvodT, zadachaTp, ZADANIYA } from '../site/js/engine/teplota.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('нагревание: все пять величин', () => {
  b(nagrev({ c: 4200, m: [2, 'кг'], t1: 20, t2: 100 }).Q, 672000); assert.match(nagrev({ c: 4200, m: [2, 'кг'], t1: 20, t2: 100 }).shagi.at(-1), /672 кДж/); b(nagrev({ c: 460, t1: 20, t2: 120, Q: [92, 'кДж'] }).m, 2); b(nagrev({ c: 4200, m: [500, 'г'], t1: 20, Q: [42, 'кДж'] }).t2, 40); b(nagrev({ c: 4200, m: [1, 'кг'], t2: 50, Q: [84, 'кДж'] }).t1, 30); const r = nagrev({ m: [2, 'кг'], t1: 10, t2: 60, Q: [92, 'кДж'] }); b(r.c, 920); assert.match(r.shagi.at(-1), /алюминий/);
  assert.match(nagrev({ c: 400, m: [1, 'кг'], t1: 100, t2: 20 }).shagi.at(-1), /отдаёт 32 кДж/); assert.throws(() => nagrev({ c: 400 })); assert.throws(() => nagrev({ c: 400, t1: 5, t2: 5, Q: [1, 'Дж'] })); assert.match(nagrev({ c: 2100, m: [1, 'кг'], t1: -20, t2: 0 }).shagi[0], /\(0 − \(−20\)\)/);
});
test('плавление, кипение, сгорание, лёд – вода – пар, баланс', () => {
  b(perehod({ vid: 'l', k: 3.4e5, m: [2, 'кг'] }).Q, 680000); b(perehod({ vid: 'q', k: 4.6e7, Q: [92, 'МДж'] }).m, 2); assert.throws(() => perehod({ vid: 'l', k: 1 }));
  const v = voda({ m: [1, 'кг'], a: 0, t1: -20, b: 2, t2: 100 }); b(v.Q, 42000 + 340000 + 420000 + 2300000); assert.equal(v.etapy.length, 4); assert.deepEqual(v.tochki.map((p) => p[1]), [-20, 0, 0, 100, 100]); b(voda({ m: [1, 'кг'], a: 2, t1: 100, b: 0, t2: 0 }).Q, -(2300000 + 420000 + 340000)); b(voda({ m: [500, 'г'], a: 1, t1: 0, b: 1, t2: 100 }).Q, 210000); assert.throws(() => voda({ m: [1, 'кг'], a: 0, t1: 5, b: 1, t2: 20 }), /Лёд/); assert.throws(() => voda({ m: [1, 'кг'], a: 1, t1: 20, b: 1, t2: 20 }));
  assert.doesNotMatch(svgGraf(v.tochki), /NaN|undefined/); b(balans({ c1: 4200, m1: [2, 'кг'], t1: 10, c2: 4200, m2: [3, 'кг'], t2: 60 }).t, 40); const k = balans({ c1: 4200, m1: [200, 'г'], t1: 20, c2: 460, m2: [100, 'г'], t2: 100 }); b(k.t, (840 * 20 + 46 * 100) / 886); assert.throws(() => balans({ c1: 1, m1: [1, 'кг'], t1: 5, c2: 1, m2: [1, 'кг'], t2: 5 }));
  assert.equal(st10(340000), '3,4 · 10^{5}'); assert.equal(st10(1e7), '10^{7}'); assert.equal(edQ(-2300000), '−2,3 МДж'); assert.equal(vvodT('−20', true), -20); assert.equal(vvodT('-20'), null); assert.equal(vvodT(''), undefined); assert.equal(vvodT('0', true), 0);
});
test('задания тренажёра', () => {
  let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 80; i += 1) { const q = zadachaTp(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
