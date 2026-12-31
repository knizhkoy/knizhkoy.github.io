import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BANK_SLOV,
  GEROI_KNIG,
  GRUPPY_SLOV,
  KOGO,
  LOVUSHKI,
  NORMY_SLOV,
  OBRAZCY,
  OSHIBKI,
  OTLICHIE,
  PLANY,
  POLYA_POMOSHCHNIKA,
  REZHIMY,
  VIDY_PROIZVEDENIY,
  VOPROSY_FAQ,
  ZADANIYA,
  nachalnyeOtvety,
  podschetSlov,
  poiskBank,
  proveritOtvet,
  slovObrazca,
  slovTekst,
  sobratChernovik,
  stranicyPdf,
} from '../site/js/engine/hargr.js';
import { NABORY } from '../scripts/lib/hargr-nabor.mjs';

const FAYLY = ['site/js/engine/hargr.js', 'site/js/engine/hargr-slova.js', 'site/js/engine/hargr-obrazcy.js', 'site/js/engine/hargr-zadaniya.js', 'site/js/hargr-stranica.js', 'scripts/lib/hargr-nabor.mjs'];
const NA_TY = /(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твоё|твои|твоего)(?![а-яё])/i;
const NA_VY = /(^|[^а-яё])(вы|вам|вас|ваш|ваша|ваше|ваши)(?![а-яё])/i;

test('банк: 120 разных черт, по 24 в группе, у каждой значение и поступок; 14 пар ловушек', () => {
  assert.equal(new Set(BANK_SLOV.map((x) => x.slovo)).size, 120);
  for (const [gr] of GRUPPY_SLOV) assert.equal(BANK_SLOV.filter((x) => x.gruppa === gr).length, 24, gr);
  for (const x of BANK_SLOV) assert.ok(x.znach.length > 8 && x.postupok.length > 8, x.slovo);
  assert.equal(LOVUSHKI.length, 14);
});

test('поиск по банку: группа, буква ё, совпадение в начале слова идёт первым', () => {
  assert.equal(poiskBank('', 'vse').length, 120);
  assert.equal(poiskBank('', 'sila').length, 24);
  assert.equal(poiskBank('честный')[0].slovo, 'честный');
  assert.ok(poiskBank('черствый', 'lyudi').some((x) => x.slovo === 'чёрствый'));
  assert.equal(poiskBank('абракадабра').length, 0);
});

test('14 характеристик: объём по классу, разные начала, у каждой черты есть доказательство', () => {
  assert.equal(OBRAZCY.length, 14);
  assert.equal(new Set(OBRAZCY.map((o) => o.id)).size, 14);
  for (const o of OBRAZCY) {
    const [min, max] = NORMY_SLOV[o.klass.replace('–', '-')];
    const n = slovObrazca(o);
    assert.ok(n >= min && n <= max, `${o.id}: ${n} слов`);
    assert.ok(o.dovody.length >= 3 && o.dovody.every(([c, d]) => c && d.length > 10), o.id);
    assert.ok(VIDY_PROIZVEDENIY.some(([k]) => k === o.gruppa), o.id);
  }
  assert.equal(new Set(OBRAZCY.map((o) => o.tekst[0].split(' ').slice(0, 2).join(' '))).size, 14);
  for (const [k] of VIDY_PROIZVEDENIY) assert.ok(OBRAZCY.some((o) => o.gruppa === k), k);
  for (const [, , [id]] of KOGO) assert.ok(OBRAZCY.some((o) => o.id === id), id);
  assert.deepEqual(GEROI_KNIG.map((k) => k.geroi.length), [10, 7]);
});

test('планы: 5 пунктов для 3–4 класса, 8 для остальных, без «ты» и «вы»', () => {
  assert.deepEqual(['3-4', '5-6', '7-9'].map((k) => PLANY[k].length), [5, 8, 8]);
  const t = JSON.stringify(PLANY);
  assert.ok(!NA_TY.test(t) && !NA_VY.test(t));
});

test('помощник: образцы полные, пустые поля названы, нет лишних точек', () => {
  for (const vid of Object.keys(POLYA_POMOSHCHNIKA)) {
    const r = sobratChernovik({ vid, otvety: nachalnyeOtvety(vid) });
    assert.equal(r.neHvataet.length, 0, vid);
    assert.ok(!/undefined|\.\.|\s{3,}| \./.test(r.tekst), r.tekst);
  }
  const odin = sobratChernovik({ otvety: nachalnyeOtvety('odin') });
  assert.equal(odin.status, 'ok', `${odin.slov} слов`);
  const pusto = sobratChernovik({ otvety: {} });
  assert.equal(pusto.status, 'pusto');
  assert.equal(pusto.neHvataet.length, 6);
  assert.match(sobratChernovik({ vid: 'sravn', otvety: nachalnyeOtvety('sravn') }).tekst, /Жилин и Костылин/);
});

test('счёт слов и окончания', () => {
  assert.equal(podschetSlov(''), 0);
  assert.equal(podschetSlov('Один два, три – четыре.'), 4);
  assert.deepEqual([1, 2, 5, 11, 21, 24].map(slovTekst), ['1\u00a0слово', '2\u00a0слова', '5\u00a0слов', '11\u00a0слов', '21\u00a0слово', '24\u00a0слова']);
});

test('тренажёр: 20 + 12 + 10, один верный ответ, буквы и длина не подсказывают', () => {
  assert.deepEqual(REZHIMY.map(([k]) => ZADANIYA.filter((z) => z.vid === k).length), [20, 12, 10]);
  for (const k of ['id', 'vopros', 'podskazka', 'poyasnenie']) assert.equal(new Set(ZADANIYA.map((z) => z[k])).size, 42, k);
  let dlinnye = 0;
  for (const z of ZADANIYA) {
    assert.equal(new Set(z.varianty).size, 4, z.id);
    const verny = z.varianty[z.verno];
    assert.ok(!z.podskazka.toLowerCase().includes(verny.toLowerCase().replace(/\.$/, '').slice(0, -2)), `${z.id}: подсказка выдаёт ответ`);
    assert.ok(!NA_TY.test(JSON.stringify(z)) && !NA_VY.test(z.vopros + z.varianty.join() + z.poyasnenie), z.id);
    if (z.varianty.every((v, i) => i === z.verno || v.length < verny.length)) dlinnye += 1;
    assert.equal(proveritOtvet(z, String(z.verno)).ok, true);
    assert.equal(proveritOtvet(z, (z.verno + 1) % 4).ok, false);
  }
  assert.ok(dlinnye <= 14, `верный ответ самый длинный: ${dlinnye} раз`);
  for (const [k] of REZHIMY) for (const n of [0, 1, 2, 3]) assert.ok(ZADANIYA.filter((z) => z.vid === k && z.verno === n).length >= 2, `${k}: буква ${n}`);
});

test('PDF: кегль, поля, длинный текст переходит на следующий лист, чужие знаки убраны', () => {
  const chernovik = sobratChernovik({ otvety: nachalnyeOtvety('odin') }).tekst;
  for (const [t, listov, geroi] of [[chernovik, 1, 'Павлуша'], [Array(6).fill(chernovik).join('\n'), 3, 'Ы'.repeat(160)], ['Ж'.repeat(400), 1, '😀 Герой \u2014 друг']]) {
    const pages = stranicyPdf({ geroi, proizvedenie: 'рассказ И. С. Тургенева «Бежин луг»', chernovik: t });
    assert.ok(pages.length >= listov, `${pages.length}`);
    for (const e of pages.flat().filter((x) => x.t)) {
      assert.ok(e.size >= 4.6 && e.y <= 282, `${e.t}: ${e.y}`);
      assert.ok(!/[\u2014\ud800-\udfff]|undefined|NaN/.test(e.t), e.t);
    }
  }
});

test('листы А4: 20 страниц, кегль от 4,6, низ до 282 мм, поля, нет полупустых', () => {
  const pozicii = NABORY.hargr.LISTY;
  for (const k of ['id', 'n', 't', 'alt']) assert.equal(new Set(pozicii.map((q) => q[k])).size, 18, k);
  const vse = pozicii.flatMap((q) => q.listy().map((svg, i) => [`${q.id}-${i + 1}`, svg]));
  assert.equal(vse.length, 20);
  for (const [id, svg] of vse) {
    let niz = 0;
    const stroki = [];
    for (const [, attr, t] of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
      if (/книжкой/.test(t)) continue;
      const chislo = (k) => Number(attr.match(new RegExp(`(?:^| )${k}="([\\d.]+)"`))?.[1]);
      const [x, y, size, w] = ['x', 'y', 'font-size', 'textLength'].map(chislo);
      const levo = /text-anchor:middle/.test(attr) ? x - w / 2 : x;
      assert.ok(size >= 4.6, `${id}: кегль ${size}: ${t}`);
      assert.ok(levo >= 10 && levo + w <= 200, `${id}: ширина ${t}`);
      assert.ok(!/[\u2014→←≥≤]|undefined|NaN/.test(t), `${id}: ${t}`);
      niz = Math.max(niz, y + size * 0.25);
      stroki.push(t);
    }
    for (const [, , y1, , y2] of svg.matchAll(/d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/g)) niz = Math.max(niz, +y1, +y2);
    for (const [, y, h] of svg.matchAll(/d="M[\d.]+ ([\d.]+)h[\d.]+v([\d.]+)h/g)) niz = Math.max(niz, +y + +h);
    assert.ok(niz <= 282 && niz >= 262, `${id}: низ ${niz}`);
    assert.ok(!NA_VY.test(stroki.join(' ').replace(/«[^»]*»/g, '')), `${id}: на листе «вы»`);
  }
});

test('язык: на странице «вы», тире короткое, почты и чужих ссылок нет', () => {
  assert.equal(VOPROSY_FAQ.length, 8);
  const t = JSON.stringify([BANK_SLOV, LOVUSHKI, OBRAZCY.map((o) => o.tekst), GEROI_KNIG, KOGO, OSHIBKI, OTLICHIE, VOPROSY_FAQ, POLYA_POMOSHCHNIKA]).replace(/«[^»]*»/g, '');
  assert.ok(!NA_TY.test(t), t.match(NA_TY)?.[0]);
  for (const f of FAYLY) {
    const s = readFileSync(f, 'utf8');
    assert.ok(!s.includes('\u2014'), `длинное тире в ${f}`);
    assert.ok(!/[\w.]+@[\w-]+\.[a-z]{2,}|https?:/i.test(s), `почта или ссылка в ${f}`);
  }
});
