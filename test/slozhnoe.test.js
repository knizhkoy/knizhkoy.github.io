import { test } from 'node:test';
import assert from 'node:assert/strict';
import { podskazka, PRED, UTVERZHDENIYA, vid, VIDY, ZAP, zadachaSl, ZADANIYA } from '../site/js/engine/slozhnoe.js';

test('вид предложения по основам и связи', () => {
  assert.equal(vid('1', 's').v, 'o'); assert.equal(vid('2', 'net').v, 'b'); assert.equal(vid('2', 's').v, 's'); assert.equal(vid('2', 'p').v, 'p'); assert.equal(vid('2', 'r').v, 'r'); for (const v of Object.keys(VIDY)) assert.ok(PRED.filter((q) => q.v === v).length >= 3, v);
  for (const q of PRED) { assert.equal(q.osn.length > 1, q.v !== 'o', q.t); assert.match(q.t, /^[А-ЯЁ].*\.$/); if (q.v === 'r') assert.equal(q.osn.length, 3); }
});
test('подсказка по союзам', () => {
  assert.equal(podskazka(''), null); assert.match(podskazka('Светит солнце, поют птицы.').tekst, /не видно/); assert.match(podskazka('Солнце село, и в лесу стемнело.').tekst, /ССП/); assert.match(podskazka('Мы взяли зонты, потому что собирался дождь.').tekst, /СПП/); const k = podskazka('Дом, который стоит у реки, построил мой дед.'); assert.equal(k.soyuzy[0].w, 'который'); assert.match(k.tekst, /СПП/); assert.match(podskazka('Катя спросила, где лежит карта.').tekst, /СПП/); assert.match(podskazka('Дождь кончился, и мы увидели, что над лесом стоит радуга.').tekst, /и сочинительный, и подчинительный/);
  for (const q of PRED) if (q.v === 'p') assert.ok(podskazka(q.t).soyuzy.some((x) => x.vid !== 's'), q.t); else if (q.v === 'b') assert.equal(podskazka(q.t).soyuzy.length, 0, q.t);
});
test('задания', () => {
  let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (const [v] of ZADANIYA) for (let i = 0; i < 150; i += 1) { const q = zadachaSl(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('')); assert.ok(!q.verno('абв')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /undefined/); } assert.equal(UTVERZHDENIYA.length, 16); assert.equal(ZAP.length, 12); assert.ok(ZAP.every(([t]) => t.split(' _').length === 2));
});
