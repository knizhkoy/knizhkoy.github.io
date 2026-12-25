import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DVOYNYE, PARY, RYADY, SINONIMY, SPORNO, antonimy, chisto, chuzhie, kartaHtml, kuski, lishniy, nayti, odinakovo, raznye, rodnya, variantyAnt, variantySin, yo } from '../site/js/engine/leksika.js';
import { frazy, lishnee, soedini, vidSlova, zamena, zapishi, znacheniya } from '../site/js/engine/leksika-list.js';
import { vSvg } from '../site/js/engine/list.js';

const PLOHO = /undefined|null|NaN|—|\[object|\[|\]/;
const poslovam = (t) => t.replace(/[^а-яё ]/gi, ' ').split(/\s+/);

test('Словарик: пары и ряды не повторяются, слово помечено в каждом примере', () => {
  assert.ok(PARY.length >= 150 && SINONIMY.length >= 200);
  assert.equal(new Set(PARY.map((q) => [yo(q.a), yo(q.b)].sort().join('/'))).size, PARY.length);
  assert.equal(new Set(SINONIMY.map((q) => yo(q.s))).size, SINONIMY.length);
  const pomecheno = (t) => assert.match(t, /^[^[\]]*\[[^[\]]+\][^[\]]*$/, t);
  for (const q of PARY) { pomecheno(q.pa); pomecheno(q.pb); assert.ok([2, 3, 4].includes(q.k), q.a); assert.notEqual(yo(q.a), yo(q.b)); }
  for (const q of SINONIMY) { pomecheno(q.p); assert.ok(q.r.length >= 1 && !q.r.some((x) => yo(x) === yo(q.s)), q.s); assert.equal(new Set(q.r).size, q.r.length, q.s); assert.match(q.o, /^[А-ЯЁ].*\.$/, `${q.s}: ${q.o}`); }
  for (const q of DVOYNYE) { q.p.forEach(pomecheno); assert.notEqual(q.z[0], q.z[1]); }
  assert.ok([...SPORNO].every((s) => DVOYNYE.some((q) => q.s === s)));
  for (const [r] of RYADY) assert.ok(r.length >= 2 && new Set(r).size === r.length);
});

test('Синоним и антоним одного слова не совпадают', () => {
  for (const q of SINONIMY) { const a = antonimy(q.s).map((x) => yo(x.s)); assert.ok(!q.r.some((x) => a.includes(yo(x))), `${q.s}: ${q.r}`); }
});

test('Поиск: ё и регистр не мешают, для формы слова есть подсказка', () => {
  assert.deepEqual(nayti('ЛЕГКИЙ').ant.map((x) => x.s), ['тяжёлый', 'трудный']);
  assert.deepEqual(nayti(' огромный! ').cherez, [{ s: 'большой', a: 'маленький' }]);
  assert.ok(nayti('большие').pohozhie.includes('большой'));
  assert.ok(nayti('кросивый').pohozhie.includes('красивый'));
  assert.deepEqual(nayti('абракадабра').pohozhie, []);
  assert.equal(nayti('123'), null);
  for (const s of ['большой', 'ключ', 'язык', 'лёгкий', 'абракадабра', 'красивые']) for (const g of ['sin', 'ant', 'om']) assert.doesNotMatch(kartaHtml(nayti(s), g), PLOHO, s);
  assert.doesNotMatch(kartaHtml(nayti('<img onerror=1>картошка')), /<img/);
});

test('Тренажёр: верный ответ один, лишние слова не близки и не противоположны', () => {
  for (const q of PARY) {
    const v = variantyAnt(q); const vernye = antonimy(q.a).map((x) => yo(x.s));
    assert.equal(v.length, 4, q.a); assert.equal(v.filter((x) => x.verno).length, 1); assert.equal(new Set(v.map((x) => x.t)).size, 4, q.a);
    assert.ok(v.filter((x) => !x.verno).every((x) => !vernye.includes(yo(x.t)) && x.h), q.a);
  }
  for (const q of SINONIMY) {
    const v = variantySin(q); const { blizkie } = rodnya(q.s);
    assert.equal(v.length, 4, q.s); assert.equal(new Set(v.map((x) => x.t)).size, 4, q.s);
    assert.ok(v.filter((x) => !x.verno).every((x) => !q.r.includes(x.t) && (!blizkie.has(yo(x.t)) || antonimy(q.s).some((a) => a.s === x.t))), `${q.s}: ${v.map((x) => x.t)}`);
  }
  assert.equal(chuzhie('большой', 'p', 5).length, 5);
});

test('Листы: слова на одном листе не спорят, ответы на месте, места хватает', () => {
  const pary = raznye(PARY.filter((q) => q.k === 2), 14, (q) => [q.a, q.b]);
  assert.equal(pary.length, 14);
  assert.equal(new Set(pary.flatMap((q) => [q.a, q.b])).size, 28);
  const listy = [
    ...soedini(pary, 'Антонимы', 'Соедини'), ...zapishi(PARY.slice(0, 28), 'Антонимы', 'Запиши'), ...frazy(PARY.filter(odinakovo).slice(0, 14), 'Антонимы'),
    ...lishnee(SINONIMY.filter((q) => q.r.length > 1).slice(0, 14).map((q) => lishniy(q)), 'Синонимы'), ...zamena(SINONIMY.slice(0, 11).map((q) => ({ p: q.p, b: q.r.join(', ') })), 'Синонимы'),
    ...znacheniya(DVOYNYE.slice(0, 5), 'Омонимы'), ...vidSlova(DVOYNYE, 'Омонимы'),
  ];
  for (const l of listy) { assert.doesNotMatch(vSvg(l), PLOHO); for (const q of l) if (q.t) { assert.ok(q.y > 8 && q.y < 291, `${q.t}: ${q.y}`); assert.ok(q.size >= 2.6, `${q.t}: ${q.size}`); } }
  const otvety = soedini(pary, 'Антонимы')[1].filter((q) => q.stroke === '#c2185b');
  assert.equal(otvety.length, 14);
  for (const q of SINONIMY.filter((x) => x.r.length > 1)) { const l = lishniy(q); assert.equal(l.slova.length, 4); assert.ok(l.slova.includes(l.l) && l.l !== q.s && !q.r.includes(l.l), q.s); }
  assert.ok(vidSlova(DVOYNYE, 'О').every((l) => !l.some((q) => /ладья|ладье/i.test(q.t ?? ''))));
  assert.deepEqual(kuski('Мы [идём] к озеру.'), { do: 'Мы ', s: 'идём', posle: ' к озеру.' });
  assert.ok(poslovam(chisto('горячий [чай]')).includes('чай'));
});
