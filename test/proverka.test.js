import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLASNYE } from '../site/js/engine/fonetika.js';
import { NABORY, dlyaLista, kartaHtml, nabor, novoeHtml, pohozheNaSluh, poPravilam, poiskSlova, razobrat, sPropuskom, slabye, vid, vybor, znak } from '../site/js/engine/proverka.js';
import { VIDY, dlina, propuski, skobki, spisok } from '../site/js/engine/proverka-list.js';
import { PRAVILA, SLOVA } from '../site/js/engine/proverka-slova.js';

const slovo = (s) => { const q = SLOVA.find((x) => x.s === s); assert.ok(q, s); return q; };
const rnd = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

test('Проверочное слово: запись словаря, ударение и вид буквы', () => {
  assert.deepEqual(razobrat("вОд'а"), { s: 'вода', u: 3, m: [1] });
  assert.equal(znak({ s: 'вода', u: 3 }), 'вода\u0301');
  assert.equal(znak({ s: 'ёлка', u: 0 }), 'ёлка');
  assert.equal(vid({ s: 'дуб' }, 2), 'p');
  assert.equal(vid({ s: 'солнце' }, 2), 'n');
  assert.equal(vid({ s: 'чувство' }, 2), 'n');
  assert.equal(vid({ s: 'блюдце' }, 3), 'p');
  assert.equal(vid({ s: 'жёлтый' }, 1), 'y');
});
test('Проверочное слово: словарик без повторов, буквы на месте, у проверочного слова буква слышна', () => {
  assert.ok(SLOVA.length >= 1400);
  assert.equal(new Set(SLOVA.map((q) => q.s)).size, SLOVA.length);
  const chered = /^[оёеаяи]$/;
  for (const q of SLOVA) {
    assert.ok(GLASNYE.includes(q.s[q.u]), q.s);
    for (const x of q.b) {
      assert.notEqual(x.i, x.vid === 'g' ? q.u : -1, `${q.s}: ударная не проверяется`);
      assert.ok(x.slovar || x.v.length, `${q.s}: нет проверки`);
      for (const v of x.v) {
        assert.ok(v.u >= 0 && GLASNYE.includes(v.s[v.u]), `${q.s}: ударение в «${v.s}»`);
        if (x.vid === 'g') assert.ok(v.s[v.u] === q.s[x.i] || (chered.test(v.s[v.u]) && 'её'.includes(v.s[v.u]) && 'её'.includes(q.s[x.i])), `${q.s} – ${v.s}`);
      }
    }
    assert.ok(!/undefined|null|NaN|—/.test(kartaHtml(q)), q.s);
  }
});
test('Проверочное слово: в тренажёре три разных слова и верное одно', () => {
  const r = rnd(5);
  for (const q of SLOVA) for (const x of q.b) {
    if (!x.v.length) continue;
    const v = vybor(SLOVA, q, x, r);
    assert.equal(v.length, 3, q.s); assert.equal(new Set(v.map((y) => y.s)).size, 3, q.s);
    assert.equal(v.filter((y) => y.verno).length, 1, q.s);
    const vernye = new Set(x.v.map((y) => y.s));
    assert.ok(v.every((y) => y.verno || !vernye.has(y.s)), q.s);
  }
  for (const k of Object.keys(NABORY)) assert.ok(nabor(SLOVA, k).length >= 24, `${k} ${nabor(SLOVA, k).length}`);
});
test('Проверочное слово: на листе нет слов, которые с пропуском читаются двояко', () => {
  assert.ok(nabor(SLOVA, 'g2').some((q) => q.s === 'леса') && !dlyaLista(SLOVA, 'g2').some((q) => q.s === 'леса'));
  for (const k of ['g2', 'g3', 'p2', 'p3', 'n3']) {
    const vidno = new Map();
    for (const q of dlyaLista(SLOVA, k)) { const p = sPropuskom(q.s, q.b.map((x) => x.i)); assert.ok(!vidno.has(p), `${q.s} и ${vidno.get(p)}: ${p}`); vidno.set(p, q.s); }
  }
});
test('Проверочное слово: поиск со звуком вместо буквы, с пропуском и похожие слова', () => {
  const { tochno, propuski: pr } = poiskSlova(SLOVA);
  assert.equal(tochno('ВОДА').s, 'вода');
  assert.ok(pr('в_да').some((q) => q.s === 'вода'));
  assert.ok(pr('со..нце').some((q) => q.s === 'солнце'));
  assert.equal(pr('вода'), null);
  assert.ok(pohozheNaSluh(SLOVA, 'вада').some((q) => q.s === 'вода'));
  assert.ok(pohozheNaSluh(SLOVA, 'сонце').some((q) => q.s === 'солнце'));
  assert.ok(pohozheNaSluh(SLOVA, 'дуп').some((q) => q.s === 'дуб'));
});
test('Проверочное слово: слабые места незнакомого слова и правила', () => {
  const mesta = (s, u) => slabye(s, u).filter((x) => x.gde === 'koren').map((x) => x.vid + s[x.i]).join(' ');
  assert.equal(mesta('барсучок', 6), 'gа pк');
  assert.equal(mesta('хлопушка', 4), 'gо pш');
  assert.equal(mesta('местность', 1), 'nт');
  assert.equal(mesta('поздний', 1), 'nд');
  assert.ok(slabye('учиться', 2).every((x) => x.i < 5), 'ТЬСЯ не проверяют');
  assert.deepEqual(poPravilam('вода').map((x) => x.b), []);
  assert.deepEqual(poPravilam('чаща').map((x) => x.b), ['ЧА', 'ЩА']);
  assert.deepEqual(poPravilam('подъезд').map((x) => x.b), ['Ъ']);
  assert.deepEqual(poPravilam('учиться').map((x) => x.b), ['ТЬСЯ']);
  assert.deepEqual(poPravilam('касса').map((x) => x.b), ['СС']);
  assert.deepEqual(poPravilam('ночь').map((x) => x.b), ['Ь']);
  assert.ok(!/undefined|null|NaN|—/.test(novoeHtml('барсучок', 6)));
});
test('Орфограммы: у каждого правила верный ответ есть среди вариантов', () => {
  assert.ok(PRAVILA.length >= 200);
  for (const q of PRAVILA) {
    assert.ok(q.pole?.length && q.b.length, JSON.stringify(q));
    for (const x of q.b) { assert.ok(x.iz.includes(x.verno), q.pole.join('')); assert.equal(new Set(x.iz).size, x.iz.length, q.pole.join('')); assert.ok(x.iz.length > 1 && q.vopros && q.h, q.s); }
  }
});
test('Проверочное слово: листы с пропусками, карточки и пары не выходят за край', () => {
  assert.equal(skobki(slovo('вода')), 'в(о)да');
  assert.ok(dlina('в(о)да', 8) > 10);
  for (const k of Object.keys(NABORY)) {
    const s = dlyaLista(SLOVA, k).slice(0, 44);
    for (const list of [...propuski(s, 'Проба'), ...spisok(s, 'Проба', 'что'), ...Object.values(VIDY).flatMap((f) => f(s, 'Проба'))]) for (const q of list) if (q.t) { assert.ok(q.t.trim() && !/undefined|NaN/.test(q.t), q.t); assert.ok(q.x >= 4 && q.x <= 206 && q.y >= 4 && q.y <= 293, `${q.t} ${q.x} ${q.y}`); }
  }
});