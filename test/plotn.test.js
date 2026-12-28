import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chi, GAZY, naytiImya, naytiVeshch, plav, reshit, TVERD, UTVERZHDENIYA, vvod, zadachaPl, ZADANIYA, ZHIDK } from '../site/js/engine/plotn.js';

test('числа', () => { assert.equal(chi(2.7), '2,7'); assert.equal(chi(0.00025), '0,00025'); assert.equal(chi(1.29), '1,29'); assert.equal(chi(0.312), '0,312'); assert.equal(chi(22600), '22\u00a0600'); assert.equal(chi(0), '0'); assert.equal(chi(2e-9), '0,000000002'); assert.equal(chi(0.1 + 0.2), '0,3'); assert.equal(vvod(''), undefined); assert.equal(vvod('абв'), null); assert.equal(vvod('-2'), null); assert.equal(vvod('2,5'), 2.5); });
test('плотность, масса, объём', () => {
  const a = reshit({ m: [270, 'г'], V: [100, 'см³ (мл)'] }); assert.ok(Math.abs(a.ro - 2700) < 1e-6); assert.match(a.shagi.at(-1), /2,7 г\/см³/); const b = reshit({ ro: [7.8, 'г/см³'], V: [2, 'дм³ (л)'] }); assert.ok(Math.abs(b.m - 15.6) < 1e-9); const c = reshit({ m: [1, 'т'], ro: [1000, 'кг/м³'] }); assert.ok(Math.abs(c.V - 1) < 1e-9);
  assert.throws(() => reshit({ m: [1, 'кг'] })); assert.match(reshit({ m: [1, 'кг'], V: [1, 'дм³ (л)'], ro: [1, 'г/см³'] }).shagi.at(-1), /сходятся/); assert.match(reshit({ m: [500, 'г'], V: [100, 'см³ (мл)'], ro: [7800, 'кг/м³'] }).shagi.at(-1), /не сходятся/);
});
test('таблица по убыванию и поиск', () => { for (const T of [TVERD, ZHIDK, GAZY]) for (let i = 1; i < T.length; i++) assert.ok(T[i - 1][1] >= T[i][1], T[i][0]); assert.equal(naytiVeshch(8900)[0][0], 'медь'); assert.equal(naytiVeshch(2700).length >= 2, true); assert.equal(naytiVeshch(5500).length, 0); assert.equal(naytiImya('мед')[0][0], 'медь'); assert.equal(naytiImya('вода').length, 2); assert.equal(plav(900, 1000), 'всплывёт'); assert.equal(plav(7800, 1000), 'утонет'); });
test('тренажёр принимает свой ответ', () => { for (const [id] of ZADANIYA) for (let i = 0; i < 400; i++) { const z = zadachaPl(id); assert.ok(z.verno(z.otvet), `${id}: ${z.vopros} → ${z.otvet}`); assert.ok(!z.verno('123456')); assert.ok(z.razbor.every((x) => x && !/undefined|NaN|e-/.test(x)), z.razbor.join('|')); assert.ok(!/undefined|NaN/.test(z.vopros)); } assert.equal(UTVERZHDENIYA.length, 16); });
