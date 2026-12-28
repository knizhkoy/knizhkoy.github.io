import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cepochka, dejstvie, risOs, risTerm, sravni, UTVERZHDENIYA, Z, zadachaOtr, ZADANIYA } from '../site/js/engine/otric.js';
import { chislo, chislom } from '../site/js/engine/schet.js';

const q = (t) => chislo(String(t)); const s = (x) => Z(x).replaceAll('−', '-');
test('действия на сетке', () => { for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) for (const [op, f] of [['+', a + b], ['-', a - b], ['*', a * b], [':', a / b]]) { if (op === ':' && !b) { assert.throws(() => dejstvie(q(a), op, q(b))); continue; } const r = dejstvie(q(a), op, q(b)); assert.ok(Math.abs(chislom(r.v) - f) < 1e-9, `${a} ${op} ${b}`); assert.ok(r.shagi.length && !/undefined|NaN/.test(r.shagi.join())); } });
test('объяснения', () => { assert.equal(dejstvie(q(-8), '+', q(5)).zapis, '−8 + 5 = −3'); assert.match(dejstvie(q(-8), '+', q(5)).shagi[0], /8 − 5 = 3/); assert.match(dejstvie(q(5), '-', q(-3)).shagi[0], /5 − \(−3\) = 5 \+ 3/); assert.equal(dejstvie(q('-1,5'), '*', q(-2)).zapis, '−1,5 · (−2) = 3'); });
test('цепочки', () => { assert.equal(s(cepochka('−5 + 8 − (−3) − 12').v), '-6'); assert.equal(cepochka('-5+8-(-3)-12').bez, '−5 + 8 + 3 − 12'); assert.equal(s(cepochka('7').v), '7'); assert.equal(s(cepochka('-1,5 - 2,5 + (-1)').v), '-5'); assert.equal(s(cepochka('(-4) + (+6) =').v), '2'); for (const t of ['', '5 * 3', '5 - -3', '(5', 'абв']) assert.throws(() => cepochka(t), undefined, t); });
test('сравнение', () => { const r = sravni('−3 5 0 −1,5 −3'); assert.equal(r.stroka, '−3 = −3 < −1,5 < 0 < 5'); assert.deepEqual(r.tabl[0], ['−3', '3', '3']); assert.throws(() => sravni('5')); assert.throws(() => sravni('5 ф')); });
test('рисунки без пустых координат', () => { for (const L of [risOs(-10, 10, { tochki: [[-3, 'А']], skachok: [-3, 4, '+7'] }), risOs(-120, 40), risTerm(-7), risTerm(null)]) assert.ok(L.length > 5 && !/NaN|undefined/.test(JSON.stringify(L))); });
test('тренажёр принимает свой ответ', () => { for (const [id] of ZADANIYA) for (let i = 0; i < 400; i++) { const z = zadachaOtr(id); const o = z.otvet.match(/ ([<>]) /)?.[1] ?? z.otvet; assert.ok(z.verno(o), `${id}: ${z.vopros} → ${z.otvet}`); assert.ok(z.razbor.every((x) => x && !/undefined|NaN/.test(x))); assert.ok(!z.verno('999')); if (z.ris) assert.ok(z.ris[1] > z.ris[0]); } assert.equal(UTVERZHDENIYA.length, 18); });
