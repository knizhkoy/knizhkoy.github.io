import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPPY, nayti, razbor, slovo, SLITNO, SOYUZY, soyuzy, TIPY, varianty, VYDELENO, zadachi } from '../site/js/engine/soyuz.js';

const w = (t) => soyuzy(t).map((x) => x.w);
test('союзы: словарь – каждый союз найден в своём предложении', () => {
  assert.ok(SOYUZY.length > 60);
  for (const q of SOYUZY) assert.ok(soyuzy(q.prim).some((x) => x.w === q.w && x.q.some((g) => g.gr === q.gr)), `${q.w}: ${q.prim} → ${w(q.prim).join('; ')}`);
  for (const g of Object.keys(GRUPPY)) assert.ok(SOYUZY.some((q) => q.gr === g), g);
});
test('союзы: слово целиком и несколько разрядов', () => {
  assert.deepEqual(slovo('чтобы').map((q) => q.gr), ['izyasn', 'cel']); assert.deepEqual(slovo('Да').map((q) => q.gr), ['soed', 'prot']); assert.equal(slovo('потому что')[0].str, 'составной'); assert.equal(slovo('ни-ни')[0].str, 'повторяющийся'); assert.equal(slovo('то ли, то ли')[0].gr, 'razd'); assert.equal(slovo('не только, но и')[0].str, 'двойной'); assert.deepEqual(slovo('дом'), []);
  assert.match(razbor(slovo('но')[0])[1], /сочинительный, противительный, простой/); assert.match(razbor(slovo('так что')[0])[1], /подчинительный, следствия, составной/);
});
test('союзы: поиск в предложении', () => {
  assert.deepEqual(w('Мы вышли рано, потому что хотели успеть, но опоздали.'), ['потому что', 'но']); assert.deepEqual(w('Что бы ты ни сказал, я приду.'), []); assert.deepEqual(w('Он сделал то же, что и я.'), ['что', 'и']); assert.deepEqual(w('Я был там один раз.'), []); assert.deepEqual(w('Несмотря на то, что шёл дождь, мы гуляли.'), ['несмотря на то что']);
  assert.deepEqual(w('И лес, и поле, и река.'), ['и – и', 'и – и', 'и – и']); assert.deepEqual(w('Он не сказал ни слова.'), []); assert.deepEqual(w('Дома и стены помогают.'), ['и']); assert.deepEqual(w('Анна или Ира'), ['или']); assert.deepEqual(w(''), []);
  for (const t of ['Привет, мир!', 'Какой день. Никак не пойму.', 'а'.repeat(2000), 'Чтобы, что, как, когда? То, то, то.']) assert.equal(nayti(t).map((x) => x.t).join(''), t.slice(0, 1500));
});
test('союзы: задания тренажёра', () => {
  const B = zadachi(); assert.ok(B.length > 100); for (const [k] of TIPY.slice(1)) assert.ok(B.filter((q) => q.tip === k).length >= 14, k);
  for (const q of B) { assert.ok(q.options.includes(q.answer), q.tekst); assert.ok(q.why.length > 8); const v = varianty(q); assert.equal(v.filter((x) => x.verno).length, 1); assert.equal(new Set(v.map((x) => x.t)).size, v.length); }
  for (const [t, g] of VYDELENO) { const s = [...t.matchAll(/\*([^*]+)\*/g)].map((m) => m[1].toLowerCase()); assert.ok(soyuzy(t.replace(/\*/g, '')).some((x) => x.t.toLowerCase() === s[0] && x.q.some((q) => q.gr === g)), `${t} → ${w(t.replace(/\*/g, '')).join('; ')}`); }
  for (const [, da, net] of SLITNO) assert.equal(da.toLowerCase().replace(/ /g, ''), net.toLowerCase().replace(/ /g, ''));
});
