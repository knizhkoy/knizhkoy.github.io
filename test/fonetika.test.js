import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLASNYE, mestaGlasnyh, pochemu, razbor, samoUdarenie } from '../site/js/engine/fonetika.js';
import { NABORY, chisla, izPolya, kartaHtml, nabor, stroki, transkripciya, trudnye } from '../site/js/engine/fonetika-karta.js';
import { VIDY } from '../site/js/engine/fonetika-list.js';
import { SLOVA, nayti } from '../site/js/engine/fonetika-slova.js';

const tr = (z) => { const s = z.replace("'", ''); return transkripciya(razbor(s, z.includes("'") ? z.indexOf("'") : samoUdarenie(s))).normalize('NFD').replace(/\u0301/g, '').normalize('NFC'); };

test('Фонетика: транскрипция слов со всеми школьными трудностями', () => {
  for (const [z, t] of [
    ["мор'оз", '[марос]'], ["с'олнце", '[сонцэ]'], ["'ягода", '[й’агада]'], ["вь'юга", '[в’й’уга]'], ["легк'о", '[л’ихко]'], ["пр'аздник", '[праз’н’ик]'], ['расчёт', '[ращ’:от]'],
    ['мяч', '[м’ач’]'], ["гл'азки", '[гласк’и]'], ["чуд'есные", '[ч’уд’эсный’и]'], ["л'истья", '[л’ис’т’й’а]'], ['ёлка', '[й’олка]'], ["сч'астье", '[щ’:ас’т’й’и]'], ["м'оется", '[мой’иц:а]'], ["уч'иться", '[уч’иц:а]'],
    ["сег'одня", '[с’ивод’н’а]'], ["кон'ечно", '[кан’эшна]'], ['что', '[што]'], ["об'ъезд".replace("'", ''), '[абй’эст]'], ["здр'авствуйте", '[здраствуй’т’и]'], ["жив'от", '[жывот]'], ["весн'а", '[в’исна]'], ["в'анна", '[ван:а]'], ["просьб'а".replace("'", ''), '[проз’ба]'], ["больш'ого", '[бал’шова]'],
  ]) { if (z.includes("'") || samoUdarenie(z) >= 0) assert.equal(tr(z), t, z); }
  assert.equal(transkripciya(razbor('объезд', 3)).replace(/\u0301/g, ''), '[абй’эст]');
  assert.equal(transkripciya(razbor('просьба', 2)).replace(/\u0301/g, ''), '[проз’ба]');
  // замок и замок: ударение меняет гласные
  assert.notEqual(tr("з'амок"), tr("зам'ок"));
});
test('Фонетика: буквы, которые дают звук вместе, стоят в одной строке', () => {
  const kak = (s, u) => stroki(razbor(s, u)).filter((q) => q.b).map((q) => `${q.b}${q.z}`.replace(/\u0301/g, '')).join(' ');
  assert.match(kak('счастье', 2), /^сч\[щ’:\] а/);
  assert.match(kak('моется', 1), /тс\[ц:\] я\[а\]$/);
  assert.match(kak('учиться', 2), /тьс\[ц:\] я\[а\]$/);
  assert.match(kak('ванна', 1), /нн\[н:\]/);
  assert.match(kak('солнце', 1), / л\[–\] н/);
  assert.equal(tr("председ'атель"), '[пр’ицс’идат’ил’]');
  assert.equal(tr("рассв'ет"), '[рас:в’эт]');
});
test('Фонетика: у каждого слова словарика верное ударение, все буквы в столбике, объяснения без пустот', () => {
  assert.ok(SLOVA.length >= 850);
  assert.equal(new Set(SLOVA.map((q) => q.s.toLowerCase())).size, SLOVA.length);
  for (const q of SLOVA) {
    assert.ok(GLASNYE.includes(q.s[q.u]?.toLowerCase()), q.s);
    const r = razbor(q.s, q.u);
    assert.equal(r.slogi.length, mestaGlasnyh(q.s).length, q.s);
    assert.equal(r.slogi.join(''), q.s);
    assert.equal(r.zvuki.filter((z) => z.gl).length, r.slogi.length, q.s);
    assert.equal(r.zvuki.filter((z) => z.ud).length, 1, q.s);
    assert.equal(stroki(r).filter((x) => x.b).map((x) => x.b).join(''), q.s);
    assert.ok(!/undefined|null|NaN|—/.test(kartaHtml(q) + kartaHtml(q, true)), q.s);
    assert.ok(pochemu(r).every((t) => /^[А-ЯЁ].*\.$/.test(t)), q.s);
  }
});
test('Фонетика: в вопросах тренажёра верный ответ есть среди вариантов и он один', () => {
  for (const q of SLOVA) {
    const r = razbor(q.s, q.u);
    for (const x of trudnye(r)) { assert.ok(x.v.length > 1 && new Set(x.v).size === x.v.length, `${q.s}: ${x.v}`); assert.ok(x.v.includes(x.verno), q.s); assert.ok(x.hint, q.s); }
    assert.ok(chisla(r).includes(r.zvuki.length) && chisla(r).includes(q.s.length) && chisla(r).length <= 6, q.s);
  }
  for (const k of Object.keys(NABORY)) assert.ok(nabor(SLOVA, k).length >= 80, k);
});
test('Фонетика: слово из поля и листы', () => {
  assert.deepEqual(izPolya('замОк', nayti), { s: 'замок', u: 3 });
  assert.deepEqual(izPolya("з'амок", nayti), { s: 'замок', u: 1 });
  assert.equal(izPolya('Солнце', nayti).u, 1);
  assert.equal(izPolya('елка', nayti).s, 'ёлка');
  assert.equal(izPolya('БАРСУЧОК', nayti).u, -1);
  assert.equal(izPolya('мышь', nayti).u, 1);
  assert.equal(izPolya('hello', nayti), null);
  for (const [k, f] of Object.entries(VIDY)) { const l = f(SLOVA.slice(0, 30), 'Проверка'); assert.ok(l.length >= 2, k); assert.ok(l.flat().every((q) => (q.t ? q.x > 0 && q.x < 210 && q.y > 0 && q.y < 297 && q.size > 1 : !/NaN|undefined/.test(q.d))), k); }
});
