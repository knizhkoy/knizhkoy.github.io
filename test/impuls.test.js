import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dvaTela, impuls, PRIMERY, risDva, svgDva, udar, UTVERZHDENIYA, VIDY, vvodZ, zadachaIm, ZADANIYA } from '../site/js/engine/impuls.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('импульс p = mv', () => {
  b(impuls({ m: [2, 'кг'], v: [3, 'м/с'] }).p, 6); b(impuls({ m: [1.5, 'т'], v: [72, 'км/ч'] }).p, 30000); b(impuls({ v: [4, 'м/с'], p: 20 }).m, 5); b(impuls({ m: [200, 'г'], p: 3 }).v, 15); assert.throws(() => impuls({ p: 1 }), /два поля/); assert.throws(() => impuls({ m: [1, 'кг'], v: [1, 'м/с'], p: 1 }), /два поля/);
  assert.equal(vvodZ('−3'), -3); assert.equal(vvodZ('-2,5'), -2.5); assert.equal(vvodZ('0'), 0); assert.equal(vvodZ(''), undefined); assert.equal(vvodZ('-'), null); assert.equal(vvodZ('абв'), null);
});
test('изменение импульса и сила удара', () => {
  const o = udar({ m: [400, 'г'], v1: 10, v2: -10, t: [20, 'мс'] }); b(o.d, -8); b(o.F, -400); assert.match(o.shagi.at(-1), /против/); b(udar({ m: [1, 'т'], v1: 72, v2: 0, ed: 'км/ч', t: [5, 'с'] }).F, -4000); assert.equal(udar({ m: [1, 'кг'], v1: 2, v2: 2 }).d, 0); assert.throws(() => udar({ v1: 1 }), /массу/);
});
test('закон сохранения импульса', () => {
  const v = dvaTela({ vid: 'vmeste', m1: 2, v1: 3, m2: 1, v2: 0 }); b(v.u1, 2); b(v.Q, 3); const u = dvaTela({ vid: 'uprugo', m1: 1, v1: 4, m2: 1, v2: 0 }); b(u.u1, 0); b(u.u2, 4); const n = dvaTela({ vid: 'uprugo', m1: 3, v1: 2, m2: 1, v2: -4 }); b(3 * n.u1 + n.u2, 2); b((3 * n.u1 ** 2 + n.u2 ** 2) / 2, 14); b(dvaTela({ vid: 'otdacha', m1: 50, v1: 3, m2: 100 }).u2, -1.5); b(dvaTela({ vid: 'vmeste', m1: 1, v1: 2, m2: 1, v2: -2 }).u1, 0);
  assert.throws(() => dvaTela({ vid: 'vmeste', m1: 1, v1: 1 }), /массы/); assert.throws(() => dvaTela({ vid: 'vmeste', m1: 1, m2: 1 }), /скорость/);
});
test('рисунок и задания', () => {
  for (const [vid] of VIDY) { const q = { vid, m1: 2, v1: 3, m2: 1, v2: -1 }; assert.doesNotMatch(svgDva(q), /NaN|undefined/); assert.ok(risDva(0, 0, q, dvaTela(q), { otv: false }).length); assert.doesNotMatch(dvaTela(q).shagi.join(''), /NaN|undefined|−−/); } assert.equal(PRIMERY.length, 10); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 120; i += 1) { const q = zadachaIm(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
