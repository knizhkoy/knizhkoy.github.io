// Объём фигур: по любым данным, числа через π, ошибки, задачи.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cherezPi, FIG, reshitO, risF, UTVERZHDENIYA, vLitrah, zadachaO, ZADANIYA } from '../site/js/engine/obyom.js';

const bl = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
test('объёмы и поверхности', () => {
  bl(reshitO('k', { a: 4 }).K.V, 64); bl(reshitO('k', { S: 96 }).K.V, 64); bl(reshitO('p', { a: 3, b: 4, c: 12 }).K.D, 13); bl(reshitO('p', { a: 3, b: 4, V: 60 }).K.c, 5);
  bl(reshitO('z', { a: 6, b: 8, h: 10 }, 'p').K.V, 240); bl(reshitO('z', { a: 6, b: 8, h: 10 }, 'p').K.S, 288); bl(reshitO('z', { a: 2, h: 3 }, 3).K.V, 3 * Math.sqrt(3)); bl(reshitO('z', { So: 12, h: 3 }, 'x').K.V, 36);
  bl(reshitO('i', { a: 6, h: 4 }, 4).K.V, 48); bl(reshitO('i', { a: 6, h: 4 }, 4).K.l, 5); bl(reshitO('i', { a: 6, l: 5 }, 4).K.V, 48); bl(reshitO('i', { a: 6, h: 4 }, 4).K.S, 96);
  bl(reshitO('c', { r: 3, h: 8 }).K.V, 72 * Math.PI); bl(reshitO('c', { d: 6, V: 72 * Math.PI }).K.h, 8); bl(reshitO('n', { r: 3, l: 5 }).K.V, 12 * Math.PI); bl(reshitO('n', { V: 12 * Math.PI, h: 4 }).K.r, 3); bl(reshitO('s', { d: 6 }).K.V, 36 * Math.PI); bl(reshitO('s', { S: 36 * Math.PI }).K.r, 3);
});
test('из любого набора – та же фигура', () => {
  for (const [f, d, n] of [['k', { a: 5 }], ['z', { a: 5, h: 7 }, 6], ['i', { a: 5, h: 7 }, 3], ['c', { r: 5, h: 7 }], ['n', { r: 5, h: 7 }], ['s', { r: 5 }]]) {
    const { K, F } = reshitO(f, d, n); const k = F.vvod.filter((q) => K[q] !== undefined); let bylo = 0;
    for (const a of k) for (const b of k) { let r; try { r = reshitO(f, { [a]: K[a], [b]: K[b] }, n); } catch (e) { if (!/Нужны/.test(e.message)) throw e; continue; } for (const q of k) bl(r.K[q], K[q]); bylo++; }
    assert.ok(bylo > 1, f);
  }
});
test('ошибки словами', () => { assert.throws(() => reshitO('c', { r: 3 }), /Нужны два числа/); assert.throws(() => reshitO('n', { r: 5, l: 4 }), /длиннее/); assert.throws(() => reshitO('c', { r: 3, d: 7, h: 1 }), /не подходят/); assert.throws(() => reshitO('k', { a: -1 }), /больше нуля/); });
test('π и литры', () => { assert.equal(cherezPi(72 * Math.PI), '72π'); assert.equal(cherezPi((32 * Math.PI) / 3), '32π/3'); assert.equal(cherezPi(Math.PI), 'π'); assert.equal(cherezPi(5), ''); bl(vLitrah(1, 'м'), 1000); bl(vLitrah(1, 'дм'), 1); bl(vLitrah(500, 'см'), 0.5); });
test('утверждения', () => { assert.equal(UTVERZHDENIYA.length, 20); assert.equal(new Set(UTVERZHDENIYA.map((u) => u[0])).size, 20); });
test('задачи: ответ сходится, чертёж рисуется', () => { for (const [v] of ZADANIYA) for (let i = 0; i < 300; i++) { const z = zadachaO(v); assert.ok(z.verno(z.otvet), `${z.vopros} ${z.otvet}`); assert.ok(!/NaN|undefined|null/.test(z.vopros + z.otvet + z.razbor.join(' ')), z.vopros); assert.ok(!z.verno('')); if (z.ris) { const L = risF(...z.ris); assert.ok(L.length > 4); assert.ok(!JSON.stringify(L).includes('NaN')); } } });
test('чертежи всех фигур', () => { for (const f of Object.keys(FIG)) for (const n of FIG[f].osn ?? [4]) { const L = risF(f, { n, pod: { a: 'a', b: 'b', c: 'c', h: 'h', r: 'r', l: 'l' } }); assert.ok(!/NaN|undefined/.test(JSON.stringify(L)), f + n); } });
