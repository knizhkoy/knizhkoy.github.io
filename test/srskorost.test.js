import { test } from 'node:test';
import assert from 'node:assert/strict';
import { poloviny, svgVt, uchastki, UTVERZHDENIYA, vremya, vtoraya, zadachaSr, ZADANIYA } from '../site/js/engine/srskorost.js';

const b = (x, y) => assert.ok(Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)), `${x} ≠ ${y}`);
test('участки и остановка', () => {
  const r = uchastki([{ s: 120, v: 60 }, { v: 0, t: 0.5 }, { v: 80, t: 1.5 }]); b(r.s, 240); b(r.t, 4); b(r.v, 60); b(r.ar, 70); assert.match(r.shagi.join('\n'), /остановка 0,5 ч/); assert.match(r.shagi.at(-1), /60 км\/ч ≈ 16,67 м\/с/); b(uchastki([{ s: 90, t: 1.5 }]).v, 60); b(uchastki([{ s: 400, t: 80 }, { s: 400, v: 10 }], 'м/с').v, 20 / 3);
  assert.throws(() => uchastki([]), /хотя бы для одного/); assert.throws(() => uchastki([{ s: 10 }]), /две величины/); assert.throws(() => uchastki([{ s: 10, v: 5, t: 9 }]), /не сходятся/); assert.throws(() => uchastki([{ v: 0 }]), /впишите время/); assert.throws(() => uchastki([{ s: 5, t: 0 }]), /больше нуля/); assert.equal(vremya(1.25, 'ч'), ' = 1 ч 15 мин'); assert.equal(vremya(2, 'ч'), '');
});
test('половины и обратная задача', () => { b(poloviny({ vid: 'put', v1: 60, v2: 40 }).v, 48); b(poloviny({ vid: 'tuda', v1: 30, v2: 60 }).v, 40); b(poloviny({ vid: 'vremya', v1: 60, v2: 40 }).v, 50); b(vtoraya({ vid: 'put', vs: 48, v1: 60 }).v, 40); b(vtoraya({ vid: 'vremya', vs: 50, v1: 60 }).v, 40); assert.throws(() => vtoraya({ vid: 'put', vs: 80, v1: 40 }), /Так не бывает/); assert.throws(() => vtoraya({ vid: 'vremya', vs: 20, v1: 60 }), /Так не бывает/); });
test('рисунок и задания', () => {
  assert.doesNotMatch(svgVt(uchastki([{ s: 120, v: 60 }, { v: 0, t: 0.5 }, { v: 80, t: 1.5 }])), /NaN|undefined/); assert.equal(svgVt(uchastki([{ s: 90, t: 1.5 }])), ''); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 150; i += 1) { const q = zadachaSr(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
