import { test } from 'node:test';
import assert from 'node:assert/strict';
import { opyt, plavanie, sila, SREDY, svgSosud, UTVERZHDENIYA, zadachaAr, ZADANIYA } from '../site/js/engine/arhimed.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('сила Архимеда: F, V, ρ', () => {
  b(sila({ ro: 1000, V: [500, 'см³ (мл)'] }).F, 5); b(sila({ ro: 1000, V: [2, 'дм³ (л)'], g: 9.8 }).F, 19.6); b(sila({ ro: 1000, V: [1, 'м³'], chast: 0.9 }).F, 9000); b(sila({ ro: 800, F: [4, 'Н'] }).V, 0.0005); b(sila({ V: [100, 'см³ (мл)'], F: [13.6, 'Н'] }).ro, 13600, 1e-3); assert.match(sila({ V: [100, 'см³ (мл)'], F: [13.6, 'Н'] }).shagi.at(-1), /ртуть/); b(sila({ ro: 1000, F: [1, 'кН'], chast: 0.5 }).V, 0.2); assert.throws(() => sila({ ro: 1000 })); assert.match(sila({ ro: 1000, V: [500, 'см³ (мл)'], F: [2, 'Н'] }).shagi.at(-1), /Проверьте/);
});
test('плавание и опыт', () => {
  const l = plavanie({ rt: 900, rz: 1000, V: [1, 'м³'] }); assert.equal(l.it, 'всплывёт'); b(l.chast, 0.9); b(l.FA, 9000); b(l.mg, 9000); const j = plavanie({ rt: 7800, rz: 1000, V: [100, 'см³ (мл)'] }); assert.equal(j.it, 'утонет'); b(j.P, 6.8); assert.match(plavanie({ rt: 1000, rz: 1000 }).shagi.at(-1), /любой глубине/); assert.throws(() => plavanie({ rt: 900 }));
  const o = opyt({ P1: 7.8, P2: 6.8 }); b(o.F, 1); b(o.V, 1e-4, 1e-9); b(o.rt, 7800, 1e-3); assert.throws(() => opyt({ P1: 2, P2: 3 })); for (const q of [l, j]) assert.doesNotMatch(svgSosud(q), /NaN|undefined/); assert.equal(SREDY[0][0], 'вода'); assert.ok(SREDY.length >= 11);
});
test('задания тренажёра', () => {
  let z = 11; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 80; i += 1) { const q = zadachaAr(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654'), q.vopros); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); }
  assert.equal(UTVERZHDENIYA.length, 16);
});
