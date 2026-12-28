// Закон Ома: расчёт по любым данным, соединения, единицы, схемы, задачи.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OM, reshitOm, reshitS, risS, risZ, sEd, UTVERZHDENIYA, velichina, zadachaOm, ZADANIYA, ZNAKI } from '../site/js/engine/om.js';

const bl = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
test('из любой пары – та же цепь', () => {
  for (const [tip, d, n] of [['o', { U: 12, R: 4 }, 2], ['e', { E: 12, r: 1, R: 5 }, 3], ['r', { ro: 0.017, l: 100, S: 2 }, 3]]) {
    const { K } = reshitOm(tip, d); const k = OM[tip].vvod.filter((q) => K[q] !== undefined); let bylo = 0; const nab = n === 2 ? k.flatMap((a) => k.map((b) => [a, b])) : k.flatMap((a) => k.flatMap((b) => k.map((c) => [a, b, c])));
    for (const q of nab) { let r; try { r = reshitOm(tip, Object.fromEntries(q.map((a) => [a, K[a]]))); } catch (e) { if (!/Впишите|Выберите/.test(e.message)) throw e; continue; } for (const a of k) if (r.K[a] !== undefined) bl(r.K[a], K[a]); bylo++; } assert.ok(bylo > 5, tip);
  }
  bl(reshitOm('o', { P: 100, U: 220 }).K.R, 484); bl(reshitOm('o', { U: 12, R: 4, t: 60 }).K.A, 2160); bl(reshitOm('e', { E: 12, r: 1, R: 5 }).K.k, 12); bl(reshitOm('r', { ro: 0.017, l: 100, d: 2 }).K.S, Math.PI);
});
test('соединения', () => { bl(reshitS('p', [4, 6, 2]).ob, 12); bl(reshitS('l', [3, 6]).ob, 2); bl(reshitS('l', [6, 6, 6]).ob, 2); const s = reshitS('s', [2, 3, 6], { U: 12 }); bl(s.ob, 4); bl(s.I, 3); bl(s.Iv[1] + s.Iv[2], 3); bl(s.Uv[0] + s.Uv[1], 12); const q = reshitS('p', [4, 6], { I: 2 }); bl(q.U, 20); bl(q.Pv[0] + q.Pv[1], 40); assert.throws(() => reshitS('s', [1, 2]), /три/); assert.throws(() => reshitS('l', [3]), /от двух/); assert.throws(() => reshitS('p', [4, 6], { U: 10, I: 5 }), /не сходятся/); });
test('единицы', () => { bl(velichina('50 мА', 'А'), 0.05); bl(velichina('2 кОм', 'Ом'), 2000); bl(velichina('1,5 МОм', 'Ом'), 1.5e6); bl(velichina('220', 'В'), 220); bl(velichina('5 мин', 'с'), 300); bl(velichina('2 ч', 'с'), 7200); bl(velichina('100 м', 'м'), 100); assert.equal(velichina('', 'А'), null); assert.ok(Number.isNaN(velichina('5 В', 'А'))); assert.ok(Number.isNaN(velichina('много', 'А'))); assert.equal(sEd(0.05, 'А'), '0,05 А (50 мА)'); assert.match(sEd(2200, 'Вт'), /2,2 кВт/); });
test('ошибки словами', () => { assert.throws(() => reshitOm('o', { U: 5 }), /два числа/); assert.throws(() => reshitOm('o', { U: 5, I: 1, R: 9 }), /не подходят/); assert.throws(() => reshitOm('e', { E: 5, U: 9, I: 1 }), /больше напряжения/); assert.throws(() => reshitOm('o', { U: 5, R: 0 }), /больше нуля/); assert.throws(() => reshitOm('r', { ro: 1, d: 2 }), /металл/); });
test('утверждения и знаки', () => { assert.equal(UTVERZHDENIYA.length, 20); assert.equal(new Set(UTVERZHDENIYA.map((u) => u[0])).size, 20); for (const [n] of ZNAKI) { const L = risZ(n); assert.ok(L.length >= 2, n); assert.ok(!/NaN|undefined/.test(JSON.stringify(L)), n); } });
test('задачи: ответ сходится, схема рисуется', () => { for (const [v] of ZADANIYA) for (let i = 0; i < 300; i++) { const z = zadachaOm(v); assert.ok(z.verno(z.otvet), `${z.vopros} ${z.otvet}`); assert.ok(!/NaN|undefined|null|e-/.test(z.vopros + z.otvet + z.razbor.join(' ')), z.vopros); assert.ok(!z.verno('')); if (z.ris) assert.ok(!/NaN|undefined/.test(JSON.stringify(risS(...z.ris)))); } });
