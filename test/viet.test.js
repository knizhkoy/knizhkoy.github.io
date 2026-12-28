import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pary, podobrat, poKornyu, sostavit, UTVERZHDENIYA, vyrazheniya, zadachaViet, ZADANIYA, Z, paraVerno } from '../site/js/engine/viet.js';
import { chislo, chislom } from '../site/js/engine/schet.js';

const q = (t) => chislo(String(t)); const kor = (...k) => podobrat(...k.map(q)); const s = (A) => A.map((x) => Z(x).replaceAll('−', '-'));
test('пары множителей', () => { assert.deepEqual(pary(10n).map((x) => x.map(Number)), [[1, 10, 11], [-1, -10, -11], [2, 5, 7], [-2, -5, -7]]); assert.equal(pary(-4n).length, 3); assert.equal(pary(0n).length, 0); });
test('подбор корней', () => {
  assert.deepEqual(s(kor(1, -7, 10).nashli), ['2', '5']); assert.equal(kor(1, -7, 10).vid, 'podbor'); assert.deepEqual(s(kor(1, 3, -10).nashli), ['-5', '2']); assert.deepEqual(s(kor(1, -6, 9).nashli), ['3', '3']);
  const p = kor(2, -7, 3); assert.equal(p.vid, 'perebros'); assert.deepEqual(s(p.nashli), ['0,5', '3']); assert.deepEqual(s(kor(-1, 5, -6).nashli), ['2', '3']); assert.deepEqual(s(kor('0.5', '-2.5', 3).nashli), ['2', '3']);
  assert.equal(kor(1, 1, 5).vid, 'net'); assert.equal(kor(1, -4, 1).vid, 'tochno'); assert.deepEqual(s(kor(1, -8, 0).nashli), ['0', '8']); assert.equal(kor(0, 2, 1).vid, 'ploho'); assert.deepEqual(s(kor(1, 0, -9).nashli), ['-3', '3']);
});
test('подбор верен на сетке коэффициентов', () => { for (let a = -4; a <= 6; a++) for (let b = -12; b <= 12; b++) for (let c = -12; c <= 12; c++) { if (!a) continue; const r = kor(a, b, c); const D = b * b - 4 * a * c; if (D < 0) { assert.equal(r.vid, 'net'); continue; } const kv = Number.isInteger(Math.sqrt(D)); assert.equal(!!r.nashli, kv, `${a} ${b} ${c}`); for (const x of r.nashli ?? []) { const v = chislom(x); assert.ok(Math.abs(a * v * v + b * v + c) < 1e-9, `${a} ${b} ${c}: ${v}`); } } });
test('уравнение по корням', () => { assert.equal(sostavit(q(3), q(-5)).priv, 'x² + 2x − 15 = 0'); assert.equal(sostavit(q('1/2'), q(3)).cel, '2x² − 7x + 3 = 0'); assert.equal(sostavit(q(4), q(-4)).priv, 'x² − 16 = 0'); });
test('второй корень', () => { assert.equal(Z(poKornyu(q(1), q(-8), null, q(3)).x2), '5'); assert.equal(poKornyu(q(1), q(-8), null, q(3)).ur, 'x² − 8x + 15 = 0'); assert.equal(poKornyu(q(2), null, q(3), q(3)).ur, '2x² − 7x + 3 = 0'); assert.throws(() => poKornyu(q(1), null, q(3), q(0))); assert.throws(() => poKornyu(q(1), null, null, q(2))); });
test('выражения с корнями', () => { for (const [a, b] of [[2, 3], [-4, 5], [-1, -6]]) { const v = vyrazheniya([BigInt(a + b), 1n], [BigInt(a * b), 1n]).map((x) => chislom(x[2])); const zhd = [a * a + b * b, (a - b) ** 2, a ** 3 + b ** 3, a * a * b + a * b * b, 1 / a + 1 / b, a / b + b / a]; v.forEach((x, i) => assert.ok(Math.abs(x - zhd[i]) < 1e-9)); } });
test('тренажёр принимает свой ответ', () => {
  assert.ok(paraVerno([q(2), q(5)])('5 и 2')); assert.ok(paraVerno([q(2), q(5)])('x1 = 2, x2 = 5')); assert.ok(paraVerno([q(-3), q(-3)])('−3')); assert.ok(!paraVerno([q(2), q(5)])('2'));
  for (const [id] of ZADANIYA) for (let i = 0; i < 300; i++) { const z = zadachaViet(id); const o = z.otvet.replace(/\s*\((?!.*\d).*\)$/, '').replace(' (один корень)', ''); assert.ok(z.verno(o), `${id}: ${z.vopros} → ${z.otvet}`); assert.ok(z.razbor.length && z.razbor.every((x) => x && !/undefined|NaN|null/.test(x)), z.razbor.join('|')); assert.ok(!/undefined|NaN|\+ −|− −/.test(z.vopros), z.vopros); }
  assert.equal(UTVERZHDENIYA.length, 18);
});
