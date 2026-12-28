// Алканы, алкены, алкины: названия, изомеры, горение, вывод формулы, рисунок, задания.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { atomyH, bezInd, brutto, cep, geom, gorenie, izomery, najti, nazvat, poBrutto, poFormule, polu, poNazvaniyu, razobrat, reakcii, risunok, SKOLKO, UTVERZHDENIYA, vsegoH, zadachaA, ZADANIYA } from '../site/js/engine/alkany.js';

test('названия: разбор и обратно', () => {
  for (const n of ['метан', 'этан', 'пропан', '2-метилпропан', '2-метилбутан', '2,2-диметилпропан', '3-метилпентан', '2,2-диметилбутан', '2,3-диметилбутан', '3-этилпентан', '2,2,4-триметилпентан', '2-метил-3-этилпентан', '4-изопропилгептан', 'этен', 'пропен', 'бутен-1', 'бутен-2', '2-метилпропен', '3-метилбутен-1', '2-метилбутен-2', '2-этилбутен-1', 'этин', 'пропин', 'бутин-2', '3-метилбутин-1', '3,3-диметилбутин-1']) assert.equal(nazvat(poNazvaniyu(n)).name, n, n);
  const kak = { '2-этилпропан': '2-метилбутан', '3-метилбутан': '2-метилбутан', '3-этил-2-метилпентан': '2-метил-3-этилпентан', 'бут-1-ен': 'бутен-1', '1-бутен': 'бутен-1', 'бутен-3': 'бутен-1', '3-метилбутен-2': '2-метилбутен-2', изобутан: '2-метилпропан', ацетилен: 'этин', изооктан: '2,2,4-триметилпентан', 'н-гексан': 'гексан', '2-метилбут-3-ин': '3-метилбутин-1', метилпропан: '2-метилпропан' }; for (const [a, b] of Object.entries(kak)) assert.equal(nazvat(poNazvaniyu(a)).name, b, a);
  for (const [t, re] of [['2,2,2-триметилпропан', /больше четырёх/], ['5-метилбутан', /номера 5 нет/], ['2-диметилбутан', /требует 2/], ['2,3-метилбутан', /приставка/], ['бутен', /Укажите/], ['бутен-4', /номером 4 нет/], ['метен', /минимум два/], ['вода', /Не понимаю/], ['', /Впишите/]]) assert.throws(() => poNazvaniyu(t), re, t);
});

test('формулы: цепочкой и молекулярная', () => {
  const f = { 'CH3-CH(CH3)-CH3': '2-метилпропан', 'CH3CH2CH2CH3': 'бутан', 'CH3-C(CH3)2-CH3': '2,2-диметилпропан', 'CH3-CH(C2H5)-CH2-CH3': '3-метилпентан', 'CH2=CH-CH3': 'пропен', 'CH≡C-CH3': 'пропин', 'CH3-CH=CH-CH3': 'бутен-2', 'СН3-СН2-СН3': 'пропан', 'CH3–C(CH3)=CH2': '2-метилпропен', 'C(CH3)4': '2,2-диметилпропан' }; for (const [a, b] of Object.entries(f)) assert.equal(nazvat(poFormule(a)).name, b, a);
  assert.throws(() => poFormule('CH3-CH3-CH3'), /номер 2.*должно быть 2, а написано 3/); assert.throws(() => poFormule('CH2=CH-CH=CH2'), /две кратные/); assert.throws(() => poFormule('NaCl'), /латинскими|C и H/);
  assert.equal(poBrutto('C5H12').kl, 'an'); assert.match(poBrutto('C3H6').tekst, /циклоалкан/); assert.equal(poBrutto('С2Н2').tekst, 'алкин'); assert.match(poBrutto('C6H6').tekst, /арен/); assert.throws(() => poBrutto('C2H7'), /чётное/); assert.throws(() => poBrutto('C2H8'), /не больше 6/);
  assert.equal(bezInd(polu(poNazvaniyu('2,2-диметилбутан'))), 'CH3–C(CH3)2–CH2–CH3'); assert.equal(bezInd(polu(poNazvaniyu('2-метил-3-этилпентан'))), 'CH3–CH(CH3)–CH(CH2–CH3)–CH2–CH3'); assert.equal(bezInd(polu(poNazvaniyu('бутин-2'))), 'CH3–C≡C–CH3');
  for (const kl of ['an', 'en', 'in']) for (const q of izomery(kl, 6)) assert.equal(nazvat(poFormule(bezInd(polu(q.m)))).name, q.name); assert.equal(razobrat('C4H8').m.c, 4); assert.equal(razobrat('C6H6').m, undefined);
});

test('изомеры: число и состав', () => {
  for (let n = 1; n <= 10; n++) assert.equal(izomery('an', n).length, SKOLKO[n], `алканы ${n}`); assert.deepEqual([2, 3, 4, 5, 6, 7].map((n) => izomery('en', n).length), [1, 1, 3, 5, 13, 27]); assert.deepEqual([2, 3, 4, 5, 6, 7].map((n) => izomery('in', n).length), [1, 1, 2, 3, 7, 14]);
  for (const [kl, d] of [['an', 2], ['en', 0], ['in', -2]]) for (const q of izomery(kl, 6)) { assert.equal(vsegoH(q.m), 12 + d); assert.ok(atomyH(q.m).every((h) => h >= 0)); }
  assert.deepEqual(izomery('an', 6).map((q) => q.name), ['гексан', '2-метилпентан', '3-метилпентан', '2,2-диметилбутан', '2,3-диметилбутан']); assert.equal(geom(poNazvaniyu('бутен-2')), true); assert.equal(geom(poNazvaniyu('бутен-1')), false); assert.equal(geom(poNazvaniyu('2-метилбутен-2')), false); assert.equal(izomery('en', 5).filter((q) => q.geom).length, 1);
});

test('реакции уравнены, формула по числам', () => {
  assert.equal(bezInd(gorenie(1, 4).t), 'CH4 + 2O2 → CO2 + 2H2O'); assert.equal(bezInd(gorenie(2, 6).t), '2C2H6 + 7O2 → 4CO2 + 6H2O'); assert.equal(bezInd(gorenie(2, 4).t), 'C2H4 + 3O2 → 2CO2 + 2H2O'); assert.equal(bezInd(gorenie(2, 2).t), '2C2H2 + 5O2 → 4CO2 + 2H2O');
  const at = (t) => { const o = {}; for (const chast of t.split(' + ')) { const [, k, f] = chast.match(/^(\d*)(.+)$/); for (const [, z, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) o[z] = (o[z] ?? 0) + Number(k || 1) * Number(n || 1); } return JSON.stringify(Object.entries(o).sort()); };
  for (const kl of ['an', 'en', 'in']) for (let n = kl === 'an' ? 1 : 2; n < 9; n++) for (const [im, u] of reakcii(kl, n)) { if (/полимер|изомер/.test(im)) continue; const [a, b] = bezInd(u).split(/ → | ⇄ /); assert.equal(at(a), at(b), u); }
  for (const kl of ['an', 'en', 'in']) for (let n = 2; n < 11; n++) { const M = 14 * n + { an: 2, en: 0, in: -2 }[kl]; assert.equal(najti(kl, 'M', String(M)).n, n); assert.equal(najti(kl, 'H', String(M / 2)).n, n); assert.equal(najti(kl, 'V', String(Math.round((M / 29) * 100) / 100)).n, n); if (kl !== 'en') assert.equal(najti(kl, 'w', String(Math.round((120000 * n) / M) / 100)).n, n, `${kl} ${n}`); }
  assert.throws(() => najti('an', 'M', '50'), /не целое/); assert.throws(() => najti('en', 'w', '85,7'), /одинаковая/); assert.throws(() => najti('an', 'M', 'abc'), /число/); assert.equal(bezInd(brutto('in', 5)), 'C5H8');
});

test('рисунок и задания', () => {
  for (const kl of ['an', 'en', 'in']) for (const q of izomery(kl, 7)) for (const zerkalo of [false, true]) { const p = risunok(q.m, { x: 5, y: 5, size: 5, nomera: true, zerkalo }); assert.ok(p.w > 10 && p.w < 90 && p.h > 4 && p.h < 40, `${q.name} ${p.w} ${p.h}`); for (const e of p.chasti) if (e.t) assert.ok(e.x >= 4 && e.x <= 6 + p.w && e.y >= 5 && e.y <= 6 + p.h, `${q.name} ${e.t}`); }
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (const [u] of ZADANIYA) for (let i = 0; i < 60; i++) { const q = zadachaA(u, rnd); assert.ok(q.verno(bezInd(q.otvet)), q.vopros); assert.ok(!q.verno('ничего')); assert.ok(q.razbor.length && !/undefined|NaN/.test(q.vopros + q.razbor.join())); } assert.equal(UTVERZHDENIYA.length, 16);
});

test('алканы: цепь длиннее 10 атомов – без названия, но с формулой', () => { const r = razobrat('C12H26'); assert.equal(r.m, undefined); assert.equal(r.b.tekst, 'алкан'); assert.throws(() => nazvat(cep(11)), /больше 10 атомов/); });
