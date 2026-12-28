import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AMP, amper, CHAST, energiya, kompas, kuda, lorenc, NAPR, pole2, POT, potok, provod, risKatushka, risMagnit, risProvod, risSila, silaKuda, st, stz, svgKatushka, svgMagnit, svgProvod, svgSila, UTVERZHDENIYA, vsvg, zadachaMp, ZADANIYA } from '../site/js/engine/magnit.js';

const b = (x, y, t = 1e-9) => assert.ok(Math.abs(x - y) <= Math.max(t, Math.abs(y) * 1e-9), `${x} ≠ ${y}`);
test('сила Ампера и число со степенью', () => {
  b(amper({ B: 0.5, I: 4, l: 0.2 }).n, 0.4); b(amper({ F: 0.4, B: 0.5, l: 0.2 }).n, 4); b(amper({ B: 0.5, I: 4, l: 0.2, a: 30 }).n, 0.2); assert.equal(amper({ B: 1, I: 1, l: 1, a: 0 }).n, 0); assert.throws(() => amper({ B: 1, I: 1 }), /пустым одно поле/); assert.throws(() => amper({ B: 1, I: 1, l: 1, a: 200 }), /от 0 до 180/); assert.throws(() => amper({ F: 1, I: 1, l: 1, a: 180 }), /сила равна нулю/);
  assert.equal(st(1.6e-19), '1,6 · 10^{−19}'); assert.equal(st(1e-7), '10^{−7}'); assert.equal(st(1e6), '10^{6}'); assert.equal(st(0.4), '0,4'); assert.equal(st(9.99996e-5), '10^{−4}'); assert.equal(stz(5e-5), '5 · 10⁻⁵'); for (const [B, I, l, F] of AMP) b(B * I * l, F); for (const [B, S, F] of POT) b(B * S, F);
});
test('сила Лоренца, провод, поток, энергия', () => {
  const [, q, m] = CHAST[0]; const r = lorenc({ q, m, B: 0.01, v: 1000 }); b(r.F / 1.6e-15, 1); b(r.R, 5.6875e-4, 1e-8); assert.match(r.shagi.join(), /окружность/); assert.equal(lorenc({ q, m, B: 1, v: 100, a: 0 }).F, 0); assert.match(lorenc({ q, m, B: 1, v: 100, a: 30 }).shagi.join(), /винтовая/); assert.throws(() => lorenc({ q, m, B: 1, v: 400000 }), /скорости света/);
  b(provod({ I: 10, r: 4 }).B, 5e-5, 1e-12); assert.match(provod({ I: 10, r: 4 }).shagi.join(), /такое же поле у Земли/); b(potok({ B: 0.5, S: 0.2, a: 60 }).F, 0.05); assert.equal(potok({ B: 1, S: 1, a: 90 }).F, 0); b(energiya({ L: 200, I: 3 }).W, 0.9);
});
test('правило левой руки', () => {
  assert.equal(kuda('p', 'o'), 'v'); assert.equal(kuda('p', 'k'), 'n'); assert.equal(kuda('v', 'o'), 'l'); assert.equal(kuda('o', 'l'), 'v'); assert.equal(kuda('p', 'v'), 'k'); assert.equal(kuda('p', 'p'), null); assert.equal(kuda('p', 'o', true), 'n'); assert.match(silaKuda({ i: 'p', b: 'l' }).shagi.join(), /равна нулю/); assert.match(silaKuda({ i: 'v', b: 'o', chto: 'elektron' }).shagi.join(), /против движения/);
  const [u] = pole2(0, -20, 18); assert.ok(u > 0.99); assert.ok(pole2(-30, 0, 18)[0] < -0.99);
});
test('чертежи и задания', () => {
  const net = (s) => assert.doesNotMatch(s, /NaN|undefined|Infinity/); for (const i of Object.keys(NAPR)) for (const q of Object.keys(NAPR)) net(svgSila({ b: q, i, f: kuda(i, q) })); net(svgMagnit() + svgProvod('k') + svgProvod('o') + svgKatushka()); net(vsvg([...risMagnit(0, 0, 60, 60, 'S'), ...risKatushka(0, 0, 60, 60, false), ...risProvod(0, 0, 40, 40, 'o', false), ...kompas(5, 5, 5, [1, 0]), ...risSila(0, 0, 60, 50, { b: 'k', i: 'p' })], 60, 60, 'x')); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 150; i += 1) { const q = zadachaMp(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); net(q.vopros + q.razbor.join('')); } assert.equal(UTVERZHDENIYA.length, 16);
});
