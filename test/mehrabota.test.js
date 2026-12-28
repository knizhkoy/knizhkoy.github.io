import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kos, kpd, moshchnost, podem, PRIMERY, rabota, SLUCHAI, svgSila, tyaga, UTVERZHDENIYA, zadachaMr, ZADANIYA, znakRaboty } from '../site/js/engine/mehrabota.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('работа силы', () => {
  b(rabota({ F: [50, 'Н'], s: [4, 'м'] }).A, 200); b(rabota({ F: [2, 'кН'], s: [50, 'см'] }).A, 1000); b(rabota({ F: [100, 'Н'], s: [10, 'м'], a: 60 }).A, 500); b(rabota({ F: [100, 'Н'], s: [10, 'м'], a: 90 }).A, 0); b(rabota({ F: [20, 'Н'], s: [3, 'м'], a: 180 }).A, -60); b(rabota({ A: [600, 'Дж'], s: [3, 'м'] }).F, 200); b(rabota({ A: [500, 'Дж'], F: [100, 'Н'], a: 60 }).s, 10);
  assert.throws(() => rabota({ F: [1, 'Н'] }), /два поля/); assert.throws(() => rabota({ A: [1, 'Дж'], F: [1, 'Н'], a: 90 }), /угол/i); assert.throws(() => rabota({ F: [1, 'Н'], s: [1, 'м'], a: 200 }), /180/); b(kos(60), 0.5);
});
test('мощность, подъём и КПД', () => {
  b(moshchnost({ A: [3, 'кДж'], t: [1, 'мин'] }).N, 50); b(moshchnost({ N: [2, 'кВт'], t: [10, 'с'] }).A, 20000); b(moshchnost({ N: [1, 'л. с.'], A: [7355, 'Дж'] }).t, 10); b(tyaga({ F: [500, 'Н'], v: [72, 'км/ч'] }).N, 10000); b(tyaga({ N: [60, 'кВт'], v: [30, 'м/с'] }).F, 2000); b(tyaga({ N: [60, 'кВт'], F: [3, 'кН'] }).v, 20);
  const p = podem({ m: [20, 'кг'], h: [3, 'м'], t: [10, 'с'], Az: [800, 'Дж'] }); b(p.A, 600); b(p.N, 60); b(p.kpd, 75); assert.throws(() => podem({ m: [20, 'кг'], h: [3, 'м'], Az: [500, 'Дж'] }), /меньше/); assert.throws(() => podem({ m: [1, 'кг'] }), /высоту/); b(kpd({ Ap: [300, 'Дж'], Az: [400, 'Дж'] }).k, 75); b(kpd({ Az: [400, 'Дж'], k: 60 }).Ap, 240); b(kpd({ Ap: [240, 'Дж'], k: 60 }).Az, 400); assert.throws(() => kpd({ Ap: [5, 'Дж'], Az: [4, 'Дж'] }), /больше/); assert.throws(() => kpd({ Az: [5, 'Дж'], k: 120 }), /100/);
});
test('рисунок и задания', () => {
  assert.deepEqual(SLUCHAI.map(([a]) => znakRaboty(a)), ['A > 0', 'A > 0', 'A < 0', 'A = 0', 'A < 0', 'A = 0']); for (const [a] of SLUCHAI) assert.doesNotMatch(svgSila(a), /NaN|undefined/); assert.equal(PRIMERY.length, 10); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 120; i += 1) { const q = zadachaMr(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined|−−/); } assert.equal(UTVERZHDENIYA.length, 16);
});
